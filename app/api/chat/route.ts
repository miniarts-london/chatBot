import { anthropic } from "@ai-sdk/anthropic";
import {
  convertToModelMessages,
  streamText,
  type UIMessage,
} from "ai";

export const maxDuration = 60;

export async function POST(req: Request) {
  const { messages }: { messages: UIMessage[] } = await req.json();

  const result = streamText({
    model: anthropic("claude-sonnet-4-6"),
    system:
      "You are MiniArts Assistant — a helpful, concise creative companion. Prefer clear, practical answers with a warm studio tone.",
    messages: await convertToModelMessages(messages),
  });

  return result.toUIMessageStreamResponse();
}
