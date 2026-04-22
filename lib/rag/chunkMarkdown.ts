const MAX_CHARS = 1800;
const OVERLAP = 200;

export type TextChunk = {
  text: string;
  sourcePath: string;
};

function sliceWithOverlap(text: string): string[] {
  if (text.length <= MAX_CHARS) return [text];
  const out: string[] = [];
  let start = 0;
  while (start < text.length) {
    const end = Math.min(start + MAX_CHARS, text.length);
    out.push(text.slice(start, end));
    if (end >= text.length) break;
    start = Math.max(0, end - OVERLAP);
  }
  return out;
}

/**
 * Split markdown on ## / ### headings, then enforce max size with overlap.
 */
export function chunkMarkdown(sourcePath: string, raw: string): TextChunk[] {
  const normalized = raw.replace(/\r\n/g, "\n").trim();
  if (!normalized) return [];

  const sections = normalized.split(/\n(?=##+ )/);
  const pieces: string[] = [];

  for (const section of sections) {
    const t = section.trim();
    if (!t) continue;
    if (t.length <= MAX_CHARS) {
      pieces.push(t);
      continue;
    }
    const sub = t.split(/\n(?=### )/);
    for (const s of sub) {
      const u = s.trim();
      if (!u) continue;
      pieces.push(...sliceWithOverlap(u));
    }
  }

  const merged: string[] = [];
  for (const p of pieces) {
    if (
      merged.length > 0 &&
      merged[merged.length - 1].length + 2 + p.length <= MAX_CHARS
    ) {
      merged[merged.length - 1] = `${merged[merged.length - 1]}\n\n${p}`;
    } else {
      merged.push(p);
    }
  }

  return merged.map((text) => ({ text, sourcePath }));
}
