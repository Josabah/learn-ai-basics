import { readdir, readFile } from "node:fs/promises";
import { join, relative } from "node:path";

import { google } from "@ai-sdk/google";
import { embedMany } from "ai";

import { chunkMarkdown } from "./chunkMarkdown";
import { corpusFingerprint, loadCache, saveCache } from "./cache";
import type { IndexedChunk } from "./types";

const CORPUS_DIR = join(process.cwd(), "content", "architecture");

const embeddingModel = google.embeddingModel("gemini-embedding-001");

type RagGlobal = {
  /** null = not loaded yet; array (possibly empty) = loaded */
  index: IndexedChunk[] | null;
  building: Promise<IndexedChunk[]> | null;
};

function ragStore(): RagGlobal {
  const g = globalThis as typeof globalThis & { __architectureRag?: RagGlobal };
  if (!g.__architectureRag) {
    g.__architectureRag = { index: null, building: null };
  }
  return g.__architectureRag;
}

async function listMarkdownFiles(dir: string): Promise<string[]> {
  const out: string[] = [];
  const entries = await readdir(dir, { withFileTypes: true });
  for (const ent of entries) {
    const abs = join(dir, ent.name);
    if (ent.isDirectory()) {
      out.push(...(await listMarkdownFiles(abs)));
    } else if (ent.isFile() && ent.name.endsWith(".md")) {
      out.push(abs);
    }
  }
  return out;
}

async function buildIndex(): Promise<IndexedChunk[]> {
  const files = await listMarkdownFiles(CORPUS_DIR);
  if (files.length === 0) {
    return [];
  }

  const fingerprint = await corpusFingerprint(CORPUS_DIR, files);
  const cached = await loadCache(fingerprint);
  if (cached && cached.length > 0) {
    return cached;
  }

  const drafts: { text: string; sourcePath: string }[] = [];
  for (const abs of files) {
    const sourcePath = relative(CORPUS_DIR, abs).replace(/\\/g, "/");
    const raw = await readFile(abs, "utf8");
    drafts.push(...chunkMarkdown(sourcePath, raw));
  }

  if (drafts.length === 0) {
    return [];
  }

  const { embeddings } = await embedMany({
    model: embeddingModel,
    values: drafts.map((d) => d.text),
    providerOptions: {
      google: { taskType: "RETRIEVAL_DOCUMENT" },
    },
  });

  const index: IndexedChunk[] = drafts.map((d, i) => ({
    text: d.text,
    sourcePath: d.sourcePath,
    embedding: embeddings[i],
  }));

  await saveCache({ fingerprint, chunks: index });
  return index;
}

/**
 * Loads or builds the in-memory embedding index (with disk cache under .rag-cache).
 */
export async function ensureIndex(): Promise<IndexedChunk[]> {
  const store = ragStore();
  if (store.index !== null) {
    return store.index;
  }
  if (store.building) {
    return store.building;
  }
  store.building = buildIndex()
    .then((idx) => {
      store.index = idx;
      store.building = null;
      return idx;
    })
    .catch((err) => {
      store.building = null;
      throw err;
    });
  return store.building;
}
