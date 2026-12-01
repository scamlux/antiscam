// Uzbek Latin writes oʻ / gʻ / tutuq belgisi with half a dozen look-alike characters.
// Collapse them to a plain ASCII apostrophe so keyword rules match every spelling.
const APOSTROPHES = /[‘’ʻʼʽ`´′]/g;

export function normalizeUz(input: string): string {
  return input.replace(APOSTROPHES, "'").toLowerCase().replace(/\s+/g, " ").trim();
}

/** Removes accents: "póyme" → "poyme". */
export function stripDiacritics(input: string): string {
  return input.normalize("NFD").replace(/\p{M}/gu, "");
}

const LEET: Record<string, string> = { "0": "o", "1": "i", "3": "e", "4": "a", "5": "s", "7": "t" };

/** Undoes digit-for-letter swaps used in fake domains: "cl1ck" → "click", "payrne" stays. */
export function unleet(input: string): string {
  return input.replace(/[013457]/g, (ch) => LEET[ch] ?? ch);
}

export function levenshtein(a: string, b: string): number {
  if (a === b) return 0;
  const row = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let diagonal = row[0];
    row[0] = i;
    for (let j = 1; j <= b.length; j++) {
      const above = row[j];
      row[j] = Math.min(row[j] + 1, row[j - 1] + 1, diagonal + (a[i - 1] === b[j - 1] ? 0 : 1));
      diagonal = above;
    }
  }
  return row[b.length];
}
