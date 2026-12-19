// The whole built site, served as in production. Needs `bun run build` first (`bun run test` does both).
import { afterAll, beforeAll, expect, test } from "bun:test";
import { mkdtempSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const port = 4719;
const base = `http://localhost:${port}`;
let server: ReturnType<typeof Bun.spawn>;
let cookie = "";

const get = (path: string) => fetch(base + path, { headers: { cookie }, redirect: "manual" });
const post = (path: string, fields: Record<string, string | Blob>, origin = base) => {
  const body = new FormData();
  for (const [k, v] of Object.entries(fields)) body.append(k, v);
  return fetch(base + path, { method: "POST", body, headers: { cookie, origin }, redirect: "manual" });
};
const png = new Blob([new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a, 0, 0, 0, 0])]);

beforeAll(async () => {
  const hash = await Bun.password.hash("clave-de-prueba-123");
  server = Bun.spawn(["bun", "dist/server/entry.mjs"], {
    env: {
      ...process.env,
      PORT: String(port),
      DATA_DIR: mkdtempSync(join(tmpdir(), "site-")),
      ADMIN_PASSWORD_HASH: Buffer.from(hash).toString("base64"),
    },
    stdout: "ignore",
  });
  for (let i = 0; i < 50 && !(await fetch(base).catch(() => null)); i++) await Bun.sleep(100);
});
afterAll(() => server.kill());

test("panel works through Astro and still rejects strangers", async () => {
  expect((await get("/admin")).headers.get("location")).toBe("/admin/login");
  expect((await post("/admin/login", { password: "clave-de-prueba-123" }, "https://malo.example")).status).toBe(403);
  const login = await post("/admin/login", { password: "clave-de-prueba-123" });
  expect(login.status).toBe(302);
  cookie = login.headers.get("set-cookie")!.split(";")[0]!;
  expect((await get("/admin")).status).toBe(200);
});

test("an empty site still has three cards for the folder to throw out", async () => {
  const home = await (await get("/")).text();
  expect(home.match(/class="pcard"/g)).toHaveLength(3);
});

test("landing shows only published content, escaped, with safe markdown", async () => {
  const project = { titulo: "<i>x</i>", descripcion: "d", enlace: "https://p.example.com", imagen: png };
  expect((await post("/admin/proyectos", { ...project, publicado: "on" })).status).toBe(302);
  await post("/admin/proyectos", { ...project, titulo: "Secreto" });
  await post("/admin/bitacora", {
    titulo: "Uno", descripcion: "d", publicado: "on",
    contenido: "<script>x</script>\n\n[a](javascript:alert(1)) [b](https://ok.example)",
  });
  const home = await (await get("/")).text();
  expect(home).toContain("&lt;i&gt;x&lt;/i&gt;");
  expect(home).not.toContain("Secreto");
  expect(home).toContain('href="/bitacora/uno"');
  const image = home.match(/src="(\/uploads\/[^"]+)"/)![1]!;
  expect((await get(image)).status).toBe(200);
  const entry = await (await get("/bitacora/uno")).text();
  expect(entry).not.toContain("<script>x");
  expect(entry).not.toContain('href="javascript');
  expect(entry).toContain('href="https://ok.example"');
  expect((await get("/bitacora/nada")).status).toBe(404);
  expect((await get("/api/proyectos")).status).toBe(200);
});

test("design images are built from img/", async () => {
  for (const path of ["/assets/foto.webp", "/assets/mano.webp"]) {
    const res = await get(path);
    expect(res.status).toBe(200);
    expect(res.headers.get("content-type")).toBe("image/webp");
  }
});
