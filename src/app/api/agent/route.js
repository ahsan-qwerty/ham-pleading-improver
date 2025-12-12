import { runAgent } from "@/lib/ai/runAgent";

export const runtime = "nodejs";

// Optional: specific maxDuration for Vercel (e.g. 5 minutes)
export const maxDuration = 300; 

export async function POST(req) {
  const body = await req.json();

  const result = await runAgent(body.messages);

  console.log("[API /api/agent] runAgent started, returning streaming response");

  // The `ai` SDK version can expose different helpers on the result.
  // Prefer the most structured streaming helpers when available,
  // and fall back gracefully if not.
  if (typeof result?.toAIStreamResponse === "function") {
    return result.toAIStreamResponse();
  }

  if (typeof result?.toDataStreamResponse === "function") {
    return result.toDataStreamResponse();
  }

  if (typeof result?.toTextStreamResponse === "function") {
    return result.toTextStreamResponse();
  }

  if (typeof result?.toReadableStream === "function") {
    return new Response(result.toReadableStream());
  }

  return new Response(
    JSON.stringify({
      error: "AI streaming helper not available on result object.",
    }),
    { status: 500, headers: { "Content-Type": "application/json" } }
  );
}


