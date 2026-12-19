import { mkdir, rm } from "node:fs/promises";
import { basename, join } from "node:path";

export const MAX_IMAGE = 5 * 1024 * 1024;

// Type comes from the bytes, never from the name the client sent. SVG is left out: it can run scripts.
function extension(b: Uint8Array) {
  const ascii = (from: number, to: number) => String.fromCharCode(...b.slice(from, to));
  if (b[0] === 0xff && b[1] === 0xd8 && b[2] === 0xff) return "jpg";
  if (b[0] === 0x89 && ascii(1, 4) === "PNG") return "png";
  if (ascii(0, 4) === "GIF8") return "gif";
  if (ascii(0, 4) === "RIFF" && ascii(8, 12) === "WEBP") return "webp";
}

export async function saveImage(file: File, dir: string) {
  if (file.size > MAX_IMAGE) throw new Error("La imagen pesa más de 5 MB.");
  const ext = extension(new Uint8Array(await file.slice(0, 12).arrayBuffer()));
  if (!ext) throw new Error("La imagen debe ser JPG, PNG, WebP o GIF.");
  const name = `${crypto.randomUUID()}.${ext}`;
  await mkdir(dir, { recursive: true });
  await Bun.write(join(dir, name), file);
  return `/uploads/${name}`;
}

export const deleteImage = (url: string, dir: string) => rm(join(dir, basename(url)), { force: true });
