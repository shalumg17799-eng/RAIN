/** The figure out of a value ("Civil unlimited 83%" → "83%", "200+ languages" → "200+"). */
export const figureOf = (text) => String(text).match(/\d[\d,.]*\+?%?/)?.[0] ?? String(text);

/** The words around it ("Civil unlimited"), for the line under a large figure. */
export const wordsOf = (text) => String(text).replace(figureOf(text), '').replace(/\s{2,}/g, ' ').trim();
