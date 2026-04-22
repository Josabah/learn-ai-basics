# learn-ai-basics

A small [Next.js](https://nextjs.org) app that chats with a **software architecture tutor** backed by **RAG** (retrieval-augmented generation). Answers are grounded in local markdown notes under `content/architecture/`, using [Google Gemini](https://ai.google.dev/) for both embeddings and the chat model via the [Vercel AI SDK](https://sdk.vercel.ai/docs).

Repository: [github.com/Josabah/learn-ai-basics](https://github.com/Josabah/learn-ai-basics)

## Prerequisites

- Node.js 20+ (matches typical Next.js 16 setups)
- A Google AI Studio API key with access to Generative Language API

## Setup

1. Clone the repository and install dependencies:

   ```bash
   git clone https://github.com/Josabah/learn-ai-basics.git
   cd learn-ai-basics
   npm install
   ```

2. Create `.env.local` in the project root:

   ```bash
   GOOGLE_GENERATIVE_AI_API_KEY=your_key_here
   ```

   The same variable is used for embeddings (`gemini-embedding-001`) and chat (`gemini-2.5-flash-lite`).

3. Start the dev server:

   ```bash
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000) and ask questions about architecture topics covered in the corpus.

## How RAG works in this project

1. **Corpus:** Markdown files in [`content/architecture/`](content/architecture/) (layering, DDD, CQRS, events, APIs, reliability, and similar topics).
2. **Indexing:** On first use, files are chunked, embedded, and kept in memory. A fingerprint of file paths and mtimes is written under `.rag-cache/` (ignored by git) so unchanged files are not re-embedded on every server start.
3. **Query:** Each chat request embeds the latest user message, scores chunks with cosine similarity, and injects the top excerpts into the system prompt before streaming a reply.

There is no separate vector database; retrieval is in-process over the indexed chunks, which is appropriate for this corpus size.

## Scripts

- `npm run dev` — development server
- `npm run build` — production build
- `npm run start` — run the production build locally
- `npm run lint` — ESLint

## Extending the knowledge base

Add or edit `.md` files under `content/architecture/`. After changes, delete the `.rag-cache` folder (or touch files so mtimes change and the fingerprint invalidates) so the next request rebuilds embeddings.

## Deployment

You can deploy on [Vercel](https://vercel.com) or any host that runs Node for Next.js. Set `GOOGLE_GENERATIVE_AI_API_KEY` in the host’s environment variables. Do not commit `.env.local` or API keys to the repository.

## Learn more

- [Next.js documentation](https://nextjs.org/docs)
- [AI SDK documentation](https://sdk.vercel.ai/docs)
