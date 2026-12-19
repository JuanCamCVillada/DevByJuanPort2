import { Database } from "bun:sqlite";
import { mkdirSync } from "node:fs";
import { dirname } from "node:path";

export const COLUMNS = {
  bitacora: ["titulo", "descripcion", "contenido", "publicado"],
  proyectos: ["titulo", "descripcion", "enlace", "imagen", "publicado"],
} as const;
export type Kind = keyof typeof COLUMNS;
export type Row = Record<string, string | number> & { id: number };

export function openDb(path: string) {
  if (path !== ":memory:") mkdirSync(dirname(path), { recursive: true });
  const db = new Database(path, { strict: true });
  db.run("PRAGMA journal_mode = WAL");
  db.run(`CREATE TABLE IF NOT EXISTS bitacora (id INTEGER PRIMARY KEY, slug TEXT UNIQUE NOT NULL,
    titulo TEXT NOT NULL, descripcion TEXT NOT NULL, contenido TEXT NOT NULL,
    fecha TEXT NOT NULL, publicado INTEGER NOT NULL)`);
  db.run(`CREATE TABLE IF NOT EXISTS proyectos (id INTEGER PRIMARY KEY, titulo TEXT NOT NULL,
    descripcion TEXT NOT NULL, enlace TEXT NOT NULL, imagen TEXT NOT NULL, publicado INTEGER NOT NULL)`);
  db.run("CREATE TABLE IF NOT EXISTS sesiones (token TEXT PRIMARY KEY, vence INTEGER NOT NULL)");
  return db;
}

function slugFor(db: Database, titulo: string) {
  const base = titulo.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase()
    .replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "entrada";
  let slug = base;
  for (let n = 2; db.query("SELECT 1 FROM bitacora WHERE slug = ?").get(slug); n++) slug = `${base}-${n}`;
  return slug;
}

// `kind` and column names come only from COLUMNS; values are always bound.
export function save(db: Database, kind: Kind, data: Record<string, string | number>, id?: number): number {
  const cols: string[] = [...COLUMNS[kind]];
  const values: (string | number)[] = cols.map((c) => data[c]!);
  if (id !== undefined) {
    db.query(`UPDATE ${kind} SET ${cols.map((c) => `${c} = ?`).join(", ")} WHERE id = ?`).run(...values, id);
    return id;
  }
  // slug and date are fixed at creation so published links do not break
  if (kind === "bitacora") {
    cols.push("slug", "fecha");
    values.push(slugFor(db, String(data.titulo)), new Date().toISOString());
  }
  const r = db.query(`INSERT INTO ${kind} (${cols.join(", ")}) VALUES (${cols.map(() => "?").join(", ")})`).run(...values);
  return Number(r.lastInsertRowid);
}

export const list = (db: Database, kind: Kind, { drafts }: { drafts: boolean }) =>
  db.query(`SELECT * FROM ${kind} ${drafts ? "" : "WHERE publicado = 1"} ORDER BY id DESC`).all() as Row[];

export const byId = (db: Database, kind: Kind, id: number) =>
  db.query(`SELECT * FROM ${kind} WHERE id = ?`).get(id) as Row | null;

export const publishedEntry = (db: Database, slug: string) =>
  db.query("SELECT * FROM bitacora WHERE slug = ? AND publicado = 1").get(slug) as Row | null;

export const remove = (db: Database, kind: Kind, id: number) => {
  db.query(`DELETE FROM ${kind} WHERE id = ?`).run(id);
};
