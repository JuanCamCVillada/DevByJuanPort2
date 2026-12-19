import { chmodSync, existsSync, readFileSync, writeFileSync } from "node:fs";

const password = prompt("Contraseña nueva (mínimo 12 caracteres):") ?? "";
if (password.length < 12) {
  console.error("Muy corta. No se guardó nada.");
  process.exit(1);
}
const hash = Buffer.from(await Bun.password.hash(password)).toString("base64");
// keep any other variables already in .env
const others = (existsSync(".env") ? readFileSync(".env", "utf8") : "")
  .split("\n").filter((l) => l && !l.startsWith("ADMIN_PASSWORD_HASH="));
writeFileSync(".env", [...others, `ADMIN_PASSWORD_HASH=${hash}`, ""].join("\n"));
chmodSync(".env", 0o600);
console.log("Contraseña guardada en .env. Ahora: bun run dev");
