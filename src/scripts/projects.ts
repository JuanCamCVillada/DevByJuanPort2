// Refreshes the cards written at build time with what Firestore has now, then starts the animation,
// which reads the cards once. If the database is slow or down, the built cards stay.
import { fetchProjects } from "../lib/projects";

try {
  const projects = await fetchProjects(2500);
  const box = document.getElementById("cards")!;
  const template = document.getElementById("pcard") as HTMLTemplateElement;
  const soon = document.getElementById("psoon") as HTMLTemplateElement;
  const cards = projects.map((p) => {
    const card = template.content.firstElementChild!.cloneNode(true) as HTMLAnchorElement;
    card.href = p.enlace;
    card.querySelector("img")!.src = p.imagen;
    card.querySelector("h3")!.textContent = p.titulo;
    card.querySelector("p")!.textContent = p.descripcion;
    return card;
  });
  // the folder animation needs three cards
  box.replaceChildren(...cards, ...Array.from({ length: Math.max(0, 3 - cards.length) }, () => soon.content.firstElementChild!.cloneNode(true)));
  document.getElementById("count")!.textContent = String(cards.length).padStart(2, "0");
} catch (e) {
  console.warn("Projects unavailable:", e);
}
await import("./landing.js");
// the loader waits for this: cards in place and layout measured
document.documentElement.dataset.ready = "";
dispatchEvent(new Event("scene-ready"));
