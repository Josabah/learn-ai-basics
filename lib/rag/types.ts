export type IndexedChunk = {
  text: string;
  sourcePath: string;
  embedding: number[];
};

export type RetrievedExcerpt = {
  text: string;
  sourcePath: string;
  score: number;
};
