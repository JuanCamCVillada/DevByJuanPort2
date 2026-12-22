// The panel. Who may read drafts or write is decided by firestore.rules, not by this file.
import { initializeApp } from "firebase/app";
import { browserSessionPersistence, getAuth, GoogleAuthProvider, onAuthStateChanged, setPersistence, signInWithPopup, signOut } from "firebase/auth";
import { addDoc, collection, deleteDoc, doc, getDocs, getFirestore, updateDoc } from "firebase/firestore/lite";
import { firebaseConfig } from "../lib/firebase";
import { isUrl, type Project } from "../lib/projects";

const app = initializeApp(firebaseConfig);
const auth = getAuth(app);
// the session dies with the tab: nothing stays signed in on the machine afterwards
void setPersistence(auth, browserSessionPersistence);
const db = getFirestore(app);
const projects = collection(db, "projects");

const $ = <T extends HTMLElement = HTMLElement>(id: string) => document.getElementById(id) as T;
const form = $<HTMLFormElement>("form");
const input = (name: string) => form.elements.namedItem(name) as HTMLInputElement;
const confirmBox = $<HTMLDialogElement>("confirm");
let editing: string | null = null, created = 0;

const say = (id: string, message = "") => { $(id).textContent = message; $(id).hidden = !message; };
const view = (name: "login" | "home" | "editor") => {
  $("login").hidden = name !== "login";
  $("app").hidden = name === "login";
  $("home").hidden = name !== "home";
  $("editor").hidden = name !== "editor";
  scrollTo(0, 0);
};

function card(p: Partial<Project>, actions: boolean) {
  const el = $<HTMLTemplateElement>("card").content.firstElementChild!.cloneNode(true) as HTMLElement;
  const img = el.querySelector("img")!;
  if (isUrl(p.imagen)) img.src = p.imagen;
  else { img.remove(); el.querySelector(".art")!.classList.add("empty"); }
  const chip = el.querySelector(".chip")!;
  chip.textContent = p.publicado ? "Publicado" : "Borrador";
  chip.classList.toggle("live", !!p.publicado);
  el.querySelector("h3")!.textContent = p.titulo ?? "";
  el.querySelector("p")!.textContent = p.descripcion ?? "";
  if (!actions) { chip.remove(); el.querySelector(".actions")!.replaceChildren(); }
  return el;
}

const read = () => ({
  titulo: input("titulo").value.trim(),
  descripcion: input("descripcion").value.trim(),
  enlace: input("enlace").value.trim(),
  imagen: input("imagen").value.trim(),
  publicado: input("publicado").checked,
});
const preview = () => {
  const p = read();
  $("preview").replaceChildren(card({ ...p, titulo: p.titulo || "Título del proyecto", descripcion: p.descripcion || "Así se verá la card en la landing." }, false));
};

function edit(id: string | null, p?: Project) {
  editing = id;
  created = p?.creado ?? 0;
  form.reset();
  if (p) {
    for (const k of ["titulo", "descripcion", "enlace", "imagen"] as const) input(k).value = p[k];
    input("publicado").checked = p.publicado;
  }
  $("editor-title").textContent = id ? "Editar proyecto" : "Nuevo proyecto";
  $("save").textContent = id ? "Guardar cambios" : "Crear";
  say("form-error");
  preview();
  view("editor");
  input("titulo").focus();
}

async function list() {
  // throws permission-denied for any account that is not the owner
  const snap = await getDocs(projects);
  const rows = snap.docs.map((d) => ({ id: d.id, p: d.data() as Project })).sort((a, b) => b.p.creado - a.p.creado);
  $("grid").replaceChildren($("new"), ...rows.map(({ id, p }) => {
    const el = card(p, true);
    el.querySelector('[data-do="edit"]')!.addEventListener("click", () => edit(id, p));
    el.querySelector('[data-do="delete"]')!.addEventListener("click", () => {
      $("confirm-title").textContent = `¿Borrar «${p.titulo}»?`;
      confirmBox.returnValue = "";
      confirmBox.showModal();
      confirmBox.addEventListener("close", async () => {
        if (confirmBox.returnValue !== "yes") return;
        try { await deleteDoc(doc(db, "projects", id)); await list(); say("home-error"); }
        catch { say("home-error", "No se pudo borrar. Comprueba tu conexión e inténtalo de nuevo."); }
      }, { once: true });
    });
    return el;
  }));
}

onAuthStateChanged(auth, async (user) => {
  if (!user) return view("login");
  try {
    await list();
    say("login-error");
    view("home");
  } catch (e) {
    const denied = (e as { code?: string }).code === "permission-denied";
    say("login-error", denied ? "Esta cuenta no tiene acceso al panel." : "No se pudo cargar el panel. Inténtalo de nuevo.");
    await signOut(auth);
  }
});

$("google").addEventListener("click", async () => {
  say("login-error");
  try {
    const google = new GoogleAuthProvider();
    google.setCustomParameters({ prompt: "select_account" }); // otherwise Google may reuse the wrong account
    await signInWithPopup(auth, google);
  }
  catch (e) {
    const code = (e as { code?: string }).code;
    if (code !== "auth/popup-closed-by-user") say("login-error", `No se pudo entrar (${code ?? "error"}).`);
  }
});
$("logout").addEventListener("click", () => signOut(auth));
$("new").addEventListener("click", () => edit(null));
$("cancel").addEventListener("click", () => view("home"));
form.addEventListener("input", preview);
form.addEventListener("submit", async (e) => {
  e.preventDefault();
  const p = read();
  if (!p.titulo || !p.descripcion || !isUrl(p.enlace) || !isUrl(p.imagen)) return say("form-error", "Completa los campos. Los enlaces empiezan por https://");
  const button = $<HTMLButtonElement>("save");
  button.disabled = true;
  try {
    if (editing) await updateDoc(doc(db, "projects", editing), { ...p, creado: created });
    else await addDoc(projects, { ...p, creado: Date.now() });
    await list();
    view("home");
  } catch { say("form-error", "No se pudo guardar. Lo escrito sigue aquí: inténtalo de nuevo."); }
  finally { button.disabled = false; }
});
