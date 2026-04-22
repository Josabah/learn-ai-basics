import { createHash } from "node:crypto";
import { mkdir, readFile, stat, writeFile } from "node:fs/promises";
import { dirname, join, relative } from "node:path";

import type { IndexedChunk } from "./types";

export type SerializedCache = {
  fingerprint: string;
  chunks: Pick<IndexedChunk, "text" | "sourcePath" | "embedding">[];
};

const CACHE_FILE = join(process.cwd(), ".rag-cache", "architecture.json");

export async function corpusFingerprint(corpusDir: string, absPaths: string[]) {
  const lines: string[] = [];
  for (const abs of [...absPaths].sort()) {
    const st = await stat(abs);
    lines.push(`${relative(corpusDir, abs)}:${st.mtimeMs}:${st.size}`);
  }
  return createHash("sha256").update(lines.join("|")).digest("hex");
}

export async function loadCache(
  fingerprint: string,
): Promise<IndexedChunk[] | null> {
  try {
    const raw = await readFile(CACHE_FILE, "utf8");
    const parsed = JSON.parse(raw) as SerializedCache;
    if (parsed.fingerprint !== fingerprint || !Array.isArray(parsed.chunks)) {
      return null;
    }
    return parsed.chunks.map((c) => ({
      text: c.text,
      sourcePath: c.sourcePath,
      embedding: c.embedding,
    }));
  } catch {
    return null;
  }
}

export async function saveCache(data: SerializedCache) {
  await mkdir(dirname(CACHE_FILE), { recursive: true });
  await writeFile(CACHE_FILE, JSON.stringify(data), "utf8");
}
