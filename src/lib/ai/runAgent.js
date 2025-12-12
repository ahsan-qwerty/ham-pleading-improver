import { streamText } from "ai";
import { openai } from "@ai-sdk/openai";
import systemPrompt from "@/lib/ai/agentPrompt";
import { tools } from "@/lib/ai/tools";

export async function runAgent(messages) {
  const result = await streamText({
    model: openai("gpt-5.1"),
    system: systemPrompt,
    messages,
    tools,
    maxSteps: 100,  // Increased for 46-page documents (need at least 92 tool calls)
  });

  return result;  // contains .toDataStreamResponse()
}
