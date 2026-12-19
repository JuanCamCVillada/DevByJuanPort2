import { Database } from "bun:sqlite";
import { cpSync, existsSync, mkdirSync } from "node:fs";
import { join } from "node:path";

const dir = process.env.DATA_DIR ?? "data";
const out = join("backups", new Date().toISOString().replace(/[:.]/g, "-"));
mkdirSync(out, { recursive: true });
new Database(join(dir, "app.db"), { readwrite: true }).query("VACUUM INTO ?").run(join(out, "app.db"));
if (existsSync(join(dir, "uploads"))) cpSync(join(dir, "uploads"), join(out, "uploads"), { recursive: true });
console.log(`Copia en ${out}`);
