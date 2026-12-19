import { join } from "node:path";
import { createApp } from "../app";
import { openDb } from "../db";

const dir = process.env.DATA_DIR ?? "data";
// base64 because Bun's .env loader expands the `$` signs inside a raw hash
const passwordHash = Buffer.from(process.env.ADMIN_PASSWORD_HASH ?? "", "base64").toString();

export const db = openDb(join(dir, "app.db"));
export const app = createApp(db, { passwordHash, uploadsDir: join(dir, "uploads") });
