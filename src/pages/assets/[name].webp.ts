// Turns the originals in assets/ and img/ into light WebP files when the site is built.
import type { APIRoute } from "astro";
import { join } from "node:path";
import sharp from "sharp";

export const prerender = true;

const IMAGES = {
  foto: () => sharp(join(process.cwd(), "assets", "Retrato.png")),
  // trimmed to the frame the folder animation is measured against
  mano: () => sharp(join(process.cwd(), "img", "Frame 1.png")).extract({ left: 0, top: 8, width: 845, height: 1033 }),
};

export const getStaticPaths = () => Object.keys(IMAGES).map((name) => ({ params: { name } }));

export const GET: APIRoute = async ({ params }) => {
  const image = await IMAGES[params.name as keyof typeof IMAGES]().webp({ quality: 86 }).toBuffer();
  return new Response(new Uint8Array(image), { headers: { "Content-Type": "image/webp" } });
};
