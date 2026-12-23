import { firebaseConfig } from "./firebase";

export type Project = { titulo: string; descripcion: string; enlace: string; imagen: string; publicado: boolean; creado: number };

/** Only http(s) may reach an href or an img src, whatever the database says. */
export const isUrl = (v: unknown): v is string => typeof v === "string" && /^https?:\/\//i.test(v);

/** Cloudinary resizes and compresses on the fly; originals weigh up to several MB. Other hosts are left as they are. */
export const lighter = (url: string) => url.replace(/^(https:\/\/res\.cloudinary\.com\/[^/]+\/image\/upload\/)(?=v\d+\/)/, "$1f_auto,q_auto,c_limit,w_800/");

/** Firestore REST `runQuery` answer -> published projects, newest first. */
export function fromRest(rows: any[]): Project[] {
  return rows
    .flatMap((r) => (r.document ? [r.document.fields] : []))
    .map((f) => ({
      titulo: f.titulo?.stringValue ?? "",
      descripcion: f.descripcion?.stringValue ?? "",
      enlace: f.enlace?.stringValue ?? "",
      imagen: lighter(f.imagen?.stringValue ?? ""),
      publicado: f.publicado?.booleanValue === true,
      creado: Number(f.creado?.integerValue ?? 0),
    }))
    .filter((p) => p.publicado && p.titulo && isUrl(p.enlace) && isUrl(p.imagen))
    .sort((a, b) => b.creado - a.creado);
}

/** Plain REST: neither the build nor the public page needs the SDK. */
export async function fetchProjects(timeout: number): Promise<Project[]> {
  const url = `https://firestore.googleapis.com/v1/projects/${firebaseConfig.projectId}/databases/(default)/documents:runQuery?key=${firebaseConfig.apiKey}`;
  const res = await fetch(url, {
    method: "POST",
    signal: AbortSignal.timeout(timeout),
    body: JSON.stringify({
      structuredQuery: {
        from: [{ collectionId: "projects" }],
        where: { fieldFilter: { field: { fieldPath: "publicado" }, op: "EQUAL", value: { booleanValue: true } } },
      },
    }),
  });
  if (!res.ok) throw new Error(`Firestore ${res.status}`);
  return fromRest(await res.json());
}
