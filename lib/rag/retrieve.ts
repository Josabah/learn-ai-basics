import { google } from "@ai-sdk/google";
import { embed } from "ai";

import { cosineSimilarity } from "./cosine";
import { ensureIndex } from "./corpus";
import type { RetrievedExcerpt } from "./types";

const embeddingModel = google.embeddingModel("gemini-embedding-001");

const DEFAULT_TOP_K = 6;
const MIN_SCORE = 0.32;

export type RetrievalResult = {
  excerpts: RetrievedExcerpt[];
  contextSection: string;
};

function formatExcerpts(excerpts: RetrievedExcerpt[]): string {
  return excerpts
    .map(
      (e, i) =>
        `### Excerpt ${i + 1} (source: ${e.sourcePath})\n\n${e.text}`,
    )
    .join("\n\n---\n\n");
}

/**
 * Embed the user query and return the top similar chunks from the course corpus.
 */
export async function retrieveForQuery(
  query: string,
  topK: number = DEFAULT_TOP_K,
): Promise<RetrievalResult> {
  const trimmed = query.trim();
  const index = await ensureIndex();

  if (!trimmed || index.length === 0) {
    return {
      excerpts: [],
      contextSection:
        "No course excerpts are available (corpus empty or query empty). Say that clearly. You may still discuss software architecture in general, and label that guidance as not coming from the attached notes.",
    };
  }

  const { embedding } = await embed({
    model: embeddingModel,
    value: trimmed,
    providerOptions: {
      google: { taskType: "RETRIEVAL_QUERY" },
    },
  });

  const scored: RetrievedExcerpt[] = index.map((chunk) => ({
    text: chunk.text,
    sourcePath: chunk.sourcePath,
    score: cosineSimilarity(embedding, chunk.embedding),
  }));

  scored.sort((a, b) => b.score - a.score);
  const top = scored.slice(0, topK).filter((s) => s.score >= MIN_SCORE);

  if (top.length === 0) {
    return {
      excerpts: [],
      contextSection:
        "No course excerpts matched this question above the relevance threshold. Tell the student the attached notes do not contain a strong match. You may offer general software architecture guidance only if you clearly separate it from the course material.",
    };
  }

  return {
    excerpts: top,
    contextSection: `Use the following excerpts as primary factual grounding when they apply. Cite the source filename when you lean on a passage.\n\n${formatExcerpts(top)}`,
  };
}
