// EN/ES button: swaps the visible text in place and remembers the choice. English stays in the HTML for search engines.
import { es } from "../lib/es";

const btn = document.getElementById("lang")!;
const originals = new Map<Text | Attr, string>();
const year = /\b20\d\d\b/;

function swap(node: Text | Attr) {
  const raw = node.nodeValue ?? "";
  const text = raw.replace(/\s+/g, " ").trim();
  const y = year.exec(text)?.[0];
  const hit = es[text] ?? (y ? es[text.replace(y, "{y}")]?.replace("{y}", y) : undefined);
  if (hit === undefined) return;
  originals.set(node, raw);
  node.nodeValue = raw.match(/^\s*/)![0] + hit + raw.match(/\s*$/)![0];
}

function translate(root: Node) {
  if (root instanceof Text) return swap(root);
  if (!(root instanceof Element) || root.matches("script,style")) return;
  for (const name of ["aria-label", "alt"]) { const a = root.getAttributeNode(name); if (a) swap(a); }
  root.childNodes.forEach(translate);
}

// project cards are re-rendered after the page loads
const later = new MutationObserver((list) => list.forEach((m) => m.addedNodes.forEach(translate)));

function set(lang: "en" | "es") {
  later.disconnect();
  originals.forEach((value, node) => { node.nodeValue = value; });
  originals.clear();
  if (lang === "es") { translate(document.body); later.observe(document.body, { childList: true, subtree: true }); }
  document.documentElement.lang = lang;
  btn.textContent = lang === "es" ? "EN" : "ES";
  btn.setAttribute("aria-label", lang === "es" ? "View in English" : "Ver en español");
  try { localStorage.setItem("lang", lang); } catch { /* private mode: the choice just is not remembered */ }
}

let saved: string | null = null;
try { saved = localStorage.getItem("lang"); } catch {}
if (saved === "es") set("es");
btn.addEventListener("click", () => set(document.documentElement.lang === "es" ? "en" : "es"));
