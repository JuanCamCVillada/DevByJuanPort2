export const day = (iso: string | number) =>
  new Intl.DateTimeFormat("en-US", { dateStyle: "long", timeZone: "America/Bogota" }).format(new Date(String(iso)));

// Raw HTML is shown as text, and only web, mail and local addresses survive as links.
export function markdown(source: string) {
  const out = Bun.markdown.html(source, { noHtmlBlocks: true, noHtmlSpans: true, tables: true });
  const clean = (attr: string) => ({
    element(el: HTMLRewriterTypes.Element) {
      if (!/^(https?:\/\/|mailto:|\/|#)/i.test(el.getAttribute(attr) ?? "")) el.removeAttribute(attr);
    },
  });
  return new HTMLRewriter().on("a", clean("href")).on("img", clean("src")).transform(out);
}
