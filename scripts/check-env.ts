if (!Buffer.from(process.env.ADMIN_PASSWORD_HASH ?? "", "base64").toString().startsWith("$argon2")) {
  console.error("Falta ADMIN_PASSWORD_HASH en .env. Genera la línea con: bun run hash");
  process.exit(1);
}
