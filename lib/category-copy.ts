/** Display fallback for the known product copy accidentally saved on Men. */
export function categoryDescriptionCopy(html: string, path: string): string {
  if (/^\/men(?:\/|$)/.test(path) && /women[’']?s side support full coverage bra/i.test(html)) {
    return "<p>Explore men's innerwear at HivraSoft, including briefs, trunks and thongs. Compare fabrics, available colours and sizes, and check each product's size guide before choosing your fit.</p>";
  }
  return html;
}
