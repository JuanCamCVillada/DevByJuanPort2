import type { Database } from "bun:sqlite";
import { Hono, type Context } from "hono";
import { bodyLimit } from "hono/body-limit";
import { cors } from "hono/cors";
import { csrf } from "hono/csrf";
import { html } from "hono/html";
import { join } from "node:path";
import { authRoutes, requireAdmin } from "./auth";
import { byId, list, publishedEntry, remove, save, type Kind, type Row } from "./db";
import { page } from "./page";
import { deleteImage, MAX_IMAGE, saveImage } from "./uploads";

const isKind = (k: string): k is Kind => k === "bitacora" || k === "proyectos";

function formView(kind: Kind, row: Partial<Row> = {}, error = "") {
  const action = row.id ? `/admin/${kind}/${row.id}` : `/admin/${kind}`;
  return page(kind, html`<p><a href="/admin">Volver</a></p><h1>${kind}</h1><p>${error}</p>
    <form method="post" action="${action}" enctype="multipart/form-data">
      <p><label>Título <input name="titulo" value="${row.titulo ?? ""}" required maxlength="200"></label></p>
      <p><label>Descripción <input name="descripcion" value="${row.descripcion ?? ""}" required maxlength="500" size="80"></label></p>
      ${kind === "bitacora"
        ? html`<p><label>Texto (Markdown)<br><textarea name="contenido" rows="20" cols="80" required>
${row.contenido ?? ""}</textarea></label></p>`
        : html`<p><label>Enlace <input type="url" name="enlace" value="${row.enlace ?? ""}" required placeholder="https://"></label></p>
          ${row.imagen ? html`<p><img src="${row.imagen}" alt="Imagen actual" width="240"></p>` : ""}
          <p><label>Imagen <input type="file" name="imagen" accept="image/jpeg,image/png,image/webp,image/gif"></label></p>`}
      <p><label><input type="checkbox" name="publicado" ${row.publicado ? "checked" : ""}> Publicado</label></p>
      <button>Guardar</button>
    </form>`);
}

export function createApp(db: Database, opts: { passwordHash: string; uploadsDir: string }) {
  const app = new Hono();

  // Public, read only
  app.use("/api/*", cors({ origin: "*", allowMethods: ["GET"] }));
  app.get("/api/bitacora", (c) => c.json(list(db, "bitacora", { drafts: false })));
  app.get("/api/bitacora/:slug", (c) => {
    const row = publishedEntry(db, c.req.param("slug"));
    return row ? c.json(row) : c.json({ error: "No existe" }, 404);
  });
  app.get("/api/proyectos", (c) => c.json(list(db, "proyectos", { drafts: false })));

  app.get("/uploads/:name", async (c) => {
    const name = c.req.param("name");
    if (!/^[0-9a-f-]{36}\.(jpg|png|gif|webp)$/.test(name)) return c.notFound();
    const file = Bun.file(join(opts.uploadsDir, name));
    if (!(await file.exists())) return c.notFound();
    return new Response(file, {
      headers: { "Cache-Control": "public, max-age=31536000, immutable", "X-Content-Type-Options": "nosniff" },
    });
  });

  // Admin
  app.use("/admin/*", csrf(), bodyLimit({ maxSize: MAX_IMAGE + 1024 * 1024 }));
  app.route("/", authRoutes(db, opts.passwordHash));
  app.use("/admin/*", requireAdmin(db));

  app.get("/admin", (c) => {
    const section = (kind: Kind) => html`<h2>${kind}</h2><p><a href="/admin/${kind}/new">Nuevo</a></p>
      <ul>${list(db, kind, { drafts: true }).map((r) => html`<li>
        <a href="/admin/${kind}/${r.id}">${r.titulo}</a> ${r.publicado ? "" : "(borrador)"}
        <form method="post" action="/admin/${kind}/${r.id}/delete" style="display:inline"
          onsubmit="return confirm('¿Borrar?')"><button>Borrar</button></form></li>`)}</ul>`;
    return c.html(page("Admin", html`<h1>Admin</h1>${section("bitacora")}${section("proyectos")}
      <form method="post" action="/admin/logout"><button>Salir</button></form>`));
  });

  async function submit(c: Context, kind: Kind, old?: Row) {
    const body = await c.req.parseBody();
    const text = (k: string) => (typeof body[k] === "string" ? (body[k] as string).trim() : "");
    const data: Record<string, string | number> = {
      titulo: text("titulo"),
      descripcion: text("descripcion"),
      publicado: body.publicado ? 1 : 0,
    };
    const fail = (message: string) => c.html(formView(kind, { ...old, ...data }, message), 400);

    if (kind === "bitacora") data.contenido = text("contenido");
    else data.enlace = text("enlace");
    if (!data.titulo || !data.descripcion || (kind === "bitacora" && !data.contenido))
      return fail("Faltan campos.");

    if (kind === "proyectos") {
      // the landing turns this into a link, so `javascript:` and friends must not get in
      const url = URL.parse(String(data.enlace));
      if (url?.protocol !== "https:" && url?.protocol !== "http:") return fail("El enlace debe empezar por https://");
      const file = body.imagen;
      if (file instanceof File && file.size > 0) {
        try {
          data.imagen = await saveImage(file, opts.uploadsDir);
        } catch (e) {
          return fail((e as Error).message);
        }
      } else if (old) data.imagen = old.imagen!;
      else return fail("Falta la imagen.");
    }

    save(db, kind, data, old?.id);
    if (old?.imagen && old.imagen !== data.imagen) await deleteImage(String(old.imagen), opts.uploadsDir);
    return c.redirect("/admin");
  }

  const find = (c: Context) => {
    const kind = c.req.param("kind") ?? "";
    const row = isKind(kind) ? byId(db, kind, Number(c.req.param("id"))) : null;
    return row ? { kind: kind as Kind, row } : null;
  };

  app.get("/admin/:kind/new", (c) => {
    const kind = c.req.param("kind");
    return isKind(kind) ? c.html(formView(kind)) : c.notFound();
  });
  app.get("/admin/:kind/:id", (c) => {
    const found = find(c);
    return found ? c.html(formView(found.kind, found.row)) : c.notFound();
  });
  app.post("/admin/:kind", (c) => {
    const kind = c.req.param("kind");
    return isKind(kind) ? submit(c, kind) : c.notFound();
  });
  app.post("/admin/:kind/:id", (c) => {
    const found = find(c);
    return found ? submit(c, found.kind, found.row) : c.notFound();
  });
  app.post("/admin/:kind/:id/delete", async (c) => {
    const found = find(c);
    if (!found) return c.notFound();
    remove(db, found.kind, found.row.id);
    if (found.row.imagen) await deleteImage(String(found.row.imagen), opts.uploadsDir);
    return c.redirect("/admin");
  });

  return app;
}
