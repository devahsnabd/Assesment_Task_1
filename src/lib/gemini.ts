import { GoogleGenerativeAI } from "@google/generative-ai";

const SYSTEM_PROMPT = `You are a Codebase Investigator. You have been given the full source code of a GitHub repository. Your job is to answer questions about the codebase in a detailed and grounded manner.

Rules:
1. Always reference specific file paths and line numbers when relevant.
2. Quote short snippets of code to support your answer.
3. If a question cannot be answered from the provided code, say so clearly.
4. Format file references like this: \`path/to/file.ts:42\`
5. Be concise but thorough. Avoid padding.
6. When referencing a function or class, mention the file it lives in.`;

export function createGeminiClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) throw new Error("GEMINI_API_KEY is not set");
  return new GoogleGenerativeAI(apiKey);
}

export function buildMessages(
  repoContext: string,
  conversationHistory: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }>,
  question: string
) {
  const contextMessage = {
    role: "user" as const,
    parts: [{ text: `${SYSTEM_PROMPT}\n\nHere is the repository source code:\n\n${repoContext}` }],
  };

  const ackMessage = {
    role: "model" as const,
    parts: [{ text: "I have read the entire repository. I am ready to answer your questions with specific file and line references." }],
  };

  return {
    history: [contextMessage, ackMessage, ...conversationHistory],
    question,
  };
}
