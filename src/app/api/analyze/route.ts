import { NextRequest } from "next/server";
import { createGeminiClient, buildMessages } from "@/lib/gemini";
import { buildRepoContext } from "@/lib/github";
import { RepoTree } from "@/types";

export async function POST(req: NextRequest) {
  try {
    const { repoTree, question, history } = (await req.json()) as {
      repoTree: RepoTree;
      question: string;
      history: Array<{ role: "user" | "model"; parts: Array<{ text: string }> }>;
    };

    if (!repoTree || !question) {
      return new Response(JSON.stringify({ error: "repoTree and question are required" }), {
        status: 400,
        headers: { "Content-Type": "application/json" },
      });
    }

    const client = createGeminiClient();
    const model = client.getGenerativeModel({ model: "gemini-2.5-flash" });

    const repoContext = buildRepoContext(repoTree);
    const { history: fullHistory, question: q } = buildMessages(repoContext, history, question);

    const chat = model.startChat({ history: fullHistory });
    const result = await chat.sendMessageStream(q);

    const encoder = new TextEncoder();
    const stream = new ReadableStream({
      async start(controller) {
        for await (const chunk of result.stream) {
          const text = chunk.text();
          if (text) {
            controller.enqueue(encoder.encode(text));
          }
        }
        controller.close();
      },
    });

    return new Response(stream, {
      headers: {
        "Content-Type": "text/plain; charset=utf-8",
        "Transfer-Encoding": "chunked",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    const message = err instanceof Error ? err.message : "Analysis failed";
    return new Response(JSON.stringify({ error: message }), {
      status: 500,
      headers: { "Content-Type": "application/json" },
    });
  }
}
