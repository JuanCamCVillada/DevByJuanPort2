import type { Database } from "bun:sqlite";
import { Hono } from "hono";
import { deleteCookie, getCookie, setCookie } from "hono/cookie";
import { createMiddleware } from "hono/factory";
import { html } from "hono/html";
import { page } from "./page";

const WEEK = 7 * 24 * 60 * 60;
const WINDOW = 15 * 60 * 1000;

export const requireAdmin = (db: Database) =>
  createMiddleware(async (c, next) => {
    const token = getCookie(c, "sesion");
    if (!token || !db.query("SELECT 1 FROM sesiones WHERE token = ? AND vence > ?").get(token, Date.now()))
      return c.redirect("/admin/login");
    c.header("Cache-Control", "no-store");
    await next();
  });

const form = (error = "") =>
  page("Entrar", html`<h1>Entrar</h1><p>${error}</p>
    <form method="post" action="/admin/login">
      <label>Contraseña <input type="password" name="password" required autofocus></label>
      <button>Entrar</button>
    </form>`);

export function authRoutes(db: Database, passwordHash: string) {
  // shortcut: one global counter in memory, so a stranger can lock the admin out for 15 min; count per IP once the proxy is known
  let fails: number[] = [];
  const app = new Hono();

  app.get("/admin/login", (c) => c.html(form()));

  app.post("/admin/login", async (c) => {
    fails = fails.filter((t) => t > Date.now() - WINDOW);
    if (fails.length >= 5) return c.html(form("Demasiados intentos. Espera 15 minutos."), 429);
    const attempt = Date.now();
    fails.push(attempt); // counted before the slow verify so parallel guesses cannot slip past
    const { password } = await c.req.parseBody();
    if (typeof password !== "string" || !password || !(await Bun.password.verify(password, passwordHash)))
      return c.html(form("Contraseña incorrecta."), 401);
    fails = fails.filter((t) => t !== attempt);
    const token = Buffer.from(crypto.getRandomValues(new Uint8Array(32))).toString("base64url");
    db.query("DELETE FROM sesiones WHERE vence <= ?").run(Date.now());
    db.query("INSERT INTO sesiones VALUES (?, ?)").run(token, Date.now() + WEEK * 1000);
    setCookie(c, "sesion", token, {
      httpOnly: true, sameSite: "Strict", path: "/", maxAge: WEEK,
      secure: process.env.NODE_ENV === "production",
    });
    return c.redirect("/admin");
  });

  app.post("/admin/logout", (c) => {
    db.query("DELETE FROM sesiones WHERE token = ?").run(getCookie(c, "sesion") ?? "");
    deleteCookie(c, "sesion", { path: "/" });
    return c.redirect("/admin/login");
  });

  return app;
}
