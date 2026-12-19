import { html } from "hono/html";
import type { HtmlEscapedString } from "hono/utils/html";

export const page = (title: string, body: HtmlEscapedString | Promise<HtmlEscapedString>) =>
  html`<!doctype html><html lang="es"><head><meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1"><title>${title}</title></head>
  <body>${body}</body></html>`;
