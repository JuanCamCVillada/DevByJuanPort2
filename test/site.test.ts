// Needs `astro build` first (`bun run test` does both).
import { es } from "../src/lib/es";
import { expect, test } from "bun:test";
import { readFileSync } from "node:fs";
import { fromRest, isUrl, lighter } from "../src/lib/projects";

test("the static site has the landing with three cards, and a panel hidden from search engines", () => {
  const home = readFileSync("dist/index.html", "utf8");
  const cards = home.replace(/<template[\s\S]*?<\/template>/g, "");
  expect(cards.match(/class="pcard"/g)?.length).toBeGreaterThanOrEqual(3);
  for (const tag of ['rel="canonical" href="https://juanvillada.dev/"', 'property="og:image"', '"@type":"Person"']) expect(home).toContain(tag);
  expect(home).toContain("Programming Fundamentals Instructor");
  expect(home).not.toContain("<form");
  expect(home).toContain('href="/Juan-Camilo-Correa-Villada-CV.pdf"');
  expect(readFileSync("dist/Juan-Camilo-Correa-Villada-CV.pdf").length).toBeGreaterThan(10_000);
  const admin = readFileSync("dist/admin/index.html", "utf8");
  expect(admin).toContain("noindex");
  expect(admin).toContain("Entrar con Google");
});

test("only published projects with http(s) links reach the page, newest first", () => {
  const row = (titulo: string, creado: number, extra: object = {}) => ({
    document: { fields: {
      titulo: { stringValue: titulo }, descripcion: { stringValue: "d" }, publicado: { booleanValue: true },
      enlace: { stringValue: "https://p.example.com" }, imagen: { stringValue: "https://i.example.com/a.jpg" },
      creado: { integerValue: String(creado) }, ...extra,
    } },
  });
  const rows = [
    row("old", 1), row("new", 2), row("draft", 3, { publicado: { booleanValue: false } }),
    row("xss", 4, { enlace: { stringValue: "javascript:alert(1)" } }), { readTime: "x" },
  ];
  expect(fromRest(rows).map((p) => p.titulo)).toEqual(["new", "old"]);
  expect(isUrl("data:text/html,x")).toBe(false);
});

test("every Spanish translation still matches text on the page", async () => {
  const html = (await Bun.file("dist/index.html").text())
    .replaceAll("&amp;", "&").replaceAll("&#38;", "&").replaceAll("&#39;", "'").replace(/\s+/g, " ").replace(/\b20\d\d\b/g, "{y}");
  const missing = Object.keys(es).filter((k) => !html.includes(k.replace(/\b20\d\d\b/g, "{y}")));
  expect(missing).toEqual([]);
});

test("only untransformed Cloudinary images are rewritten", () => {
  expect(lighter("https://res.cloudinary.com/x/image/upload/v1/a.png")).toBe("https://res.cloudinary.com/x/image/upload/f_auto,q_auto,c_limit,w_800/v1/a.png");
  for (const same of ["https://res.cloudinary.com/x/image/upload/w_100/v1/a.png", "https://example.com/a.png"]) expect(lighter(same)).toBe(same);
});
