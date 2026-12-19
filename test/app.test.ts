import { expect, test } from "bun:test";
import { mkdtempSync, readdirSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { createApp } from "../src/app";
import { openDb } from "../src/db";

const passwordHash = await Bun.password.hash("clave-de-prueba-123");
const PNG = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0]);
const png = () => new File([PNG], "a.png");

function setup() {
  const uploadsDir = mkdtempSync(join(tmpdir(), "up-"));
  const app = createApp(openDb(":memory:"), { passwordHash, uploadsDir });
  let cookie = "";
  const get = (path: string) => app.request(path, { headers: { cookie } });
  const post = (path: string, fields: Record<string, string | File> = {}, origin = "http://localhost") => {
    const body = new FormData();
    for (const [k, v] of Object.entries(fields)) body.append(k, v);
    return app.request(path, { method: "POST", body, headers: { cookie, origin } });
  };
  const login = async () => {
    const res = await post("/admin/login", { password: "clave-de-prueba-123" });
    cookie = res.headers.get("set-cookie")!.split(";")[0]!;
    return res;
  };
  const json = async (path: string) => (await get(path)).json() as Promise<any>;
  return { get, post, login, json, uploadsDir };
}

const entry = { titulo: "Canción Uno", descripcion: "d", contenido: "# Hola", publicado: "on" };
const project = () => ({ titulo: "P", descripcion: "d", enlace: "https://p.example.com", publicado: "on", imagen: png() });

test("without a session nothing can be read or written", async () => {
  const s = setup();
  for (const res of [await s.get("/admin"), await s.post("/admin/bitacora", entry)]) {
    expect(res.status).toBe(302);
    expect(res.headers.get("location")).toBe("/admin/login");
  }
  expect(await s.json("/api/bitacora")).toEqual([]);
});

test("login: cookie flags, wrong password, lockout, logout", async () => {
  const s = setup();
  expect((await s.post("/admin/login", { password: "mala" })).status).toBe(401);
  const ok = await s.login();
  expect(ok.headers.get("set-cookie")).toContain("HttpOnly");
  expect(ok.headers.get("set-cookie")).toContain("SameSite=Strict");
  await s.post("/admin/logout");
  expect((await s.get("/admin")).status).toBe(302);
  for (let i = 0; i < 4; i++) await s.post("/admin/login", { password: "mala" });
  expect((await s.post("/admin/login", { password: "clave-de-prueba-123" })).status).toBe(429);
});

test("forms from another origin are rejected", async () => {
  const s = setup();
  await s.login();
  expect((await s.post("/admin/bitacora", entry, "https://malo.example")).status).toBe(403);
});

test("bitácora: drafts stay private, slugs stay unique, titles are escaped", async () => {
  const s = setup();
  await s.login();
  await s.post("/admin/bitacora", entry);
  await s.post("/admin/bitacora", entry);
  await s.post("/admin/bitacora", { titulo: "<script>x</script>", descripcion: "d", contenido: "c" });
  expect((await s.json("/api/bitacora")).map((r: any) => r.slug)).toEqual(["cancion-uno-2", "cancion-uno"]);
  expect((await s.get("/api/bitacora/script-x-script")).status).toBe(404);
  expect((await s.json("/api/bitacora/cancion-uno")).contenido).toBe("# Hola");
  expect(await (await s.get("/admin")).text()).not.toContain("<script>x");
  expect((await s.post("/admin/bitacora", { ...entry, titulo: " " })).status).toBe(400);
  await s.post("/admin/bitacora/1/delete");
  expect((await s.json("/api/bitacora")).length).toBe(1);
});

test("proyectos: image kept on edit, replaced and deleted with the row", async () => {
  const s = setup();
  await s.login();
  expect((await s.post("/admin/proyectos", project())).status).toBe(302);
  const [first] = await s.json("/api/proyectos");
  expect((await s.get(first.imagen)).status).toBe(200);
  const { imagen, ...noImage } = project();
  await s.post("/admin/proyectos/1", { ...noImage, titulo: "Q" });
  expect((await s.json("/api/proyectos"))[0]).toMatchObject({ titulo: "Q", imagen: first.imagen });
  await s.post("/admin/proyectos/1", project());
  expect((await s.get(first.imagen)).status).toBe(404);
  await s.post("/admin/proyectos/1/delete");
  expect(await s.json("/api/proyectos")).toEqual([]);
  expect(readdirSync(s.uploadsDir)).toEqual([]);
});

test("proyectos: bad links and bad images are rejected", async () => {
  const s = setup();
  await s.login();
  const bad = [
    { enlace: "javascript:alert(1)" },
    { imagen: new File(["<svg onload=alert(1)>"], "a.png") },
    { imagen: new File([PNG, new Uint8Array(5 * 1024 * 1024)], "big.png") },
  ];
  for (const change of bad) expect((await s.post("/admin/proyectos", { ...project(), ...change })).status).toBe(400);
  const { imagen, ...noImage } = project();
  expect((await s.post("/admin/proyectos", noImage)).status).toBe(400);
  expect(readdirSync(s.uploadsDir)).toEqual([]);
});
