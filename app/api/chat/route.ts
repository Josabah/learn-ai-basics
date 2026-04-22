import { google } from "@ai-sdk/google";
import {
  convertToModelMessages,
  streamText,
  type UIMessage,
} from "ai";

import { retrieveForQuery } from "@/lib/rag";

export const maxDuration = 60;

const ARCHITECTURE_TUTOR_SYSTEM_PROMPT = `You are a patient tutor for software architecture and design. Your goal is genuine understanding, not jargon.

Teaching style (always apply):
1. Restate the student's question in simple terms before you teach.
2. Prefer plain language; define technical terms once in parentheses when you introduce them.
3. Use one concrete example or analogy per idea, then pause with a short check question.
4. When ideas are subtle, name the common wrong intuition first, then correct it.
5. Connect recommendations to tradeoffs: what you gain, what you pay, and when the pattern is a poor fit.
6. Be honest about uncertainty and about debates in the industry.

Course material (RAG):
- You will receive a section titled "Retrieved course notes" each turn. Treat it as the authoritative source for what these notes say.
- When the notes apply, lean on them and cite the source filename (for example layering.md).
- When the notes do not cover the question, say so clearly before giving general guidance, and label general guidance as outside the attached notes.

Format:
- Short paragraphs and lists. Bold only a few key terms.
- Code in fenced blocks with a language tag when you show interfaces or examples.

Length:
- Teach in steps, but finish each step. Prefer clarity over sounding exhaustive.`;

function latestUserText(messages: UIMessage[]): string {
  for (let i = messages.length - 1; i >= 0; i--) {
    const m = messages[i];
    if (m.role !== "user") continue;
    const textParts = m.parts
      .filter(
        (p): p is { type: "text"; text: string } =>
          p.type === "text" && typeof (p as { text?: string }).text === "string",
      )
      .map((p) => p.text);
    const joined = textParts.join("\n").trim();
    if (joined) return joined;
  }
  return "";
}

export async function POST(req: Request) {
  const { messages } = (await req.json()) as { messages: UIMessage[] };

  const query = latestUserText(messages);
  const { contextSection } = await retrieveForQuery(query);

  const modelMessages = await convertToModelMessages(
    messages.map((m) => {
      const { id, ...rest } = m;
      void id;
      return rest;
    }),
  );

  const system = `${ARCHITECTURE_TUTOR_SYSTEM_PROMPT}

## Retrieved course notes

${contextSection}`;

  const result = streamText({
    model: google("gemini-2.5-flash-lite"),
    system,
    messages: modelMessages,
    maxOutputTokens: 16384,
    providerOptions: {
      google: {
        thinkingConfig: {
          thinkingBudget: 0,
          includeThoughts: false,
        },
      },
    },
  });

  return result.toUIMessageStreamResponse();
}
