// ─────────────────────────────────────────────────────────────
// Thin Anthropic wrapper used by every agent.
// `aiJSON()` asks Claude for a strict JSON object and parses it,
// with a couple of safety nets (markdown fences, leading prose).
// If no API key is set, `aiEnabled()` returns false and agents use
// their deterministic mock generators instead.
// ─────────────────────────────────────────────────────────────

import Anthropic from "@anthropic-ai/sdk";

export const MODEL = "claude-sonnet-4-6";

export function aiEnabled(): boolean {
  return !!process.env.ANTHROPIC_API_KEY;
}

let _client: Anthropic | null = null;
function client(): Anthropic {
  if (!_client) _client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });
  return _client;
}

function extractJson(text: string): string {
  const fence = text.match(/```(?:json)?\s*([\s\S]*?)```/i);
  if (fence) return fence[1].trim();
  const first = text.indexOf("{");
  const firstArr = text.indexOf("[");
  const start =
    firstArr !== -1 && (firstArr < first || first === -1) ? firstArr : first;
  if (start === -1) return text.trim();
  const lastObj = text.lastIndexOf("}");
  const lastArr = text.lastIndexOf("]");
  const end = Math.max(lastObj, lastArr);
  return text.slice(start, end + 1).trim();
}

/**
 * Run a single-turn prompt and parse the JSON result.
 * @throws if the model output can't be parsed as JSON.
 */
export async function aiJSON<T>(opts: {
  system: string;
  user: string;
  maxTokens?: number;
  temperature?: number;
}): Promise<T> {
  const msg = await client().messages.create({
    model: MODEL,
    max_tokens: opts.maxTokens ?? 2048,
    temperature: opts.temperature ?? 0.6,
    system: opts.system,
    messages: [{ role: "user", content: opts.user }],
  });

  const text = msg.content
    .filter((b): b is Anthropic.TextBlock => b.type === "text")
    .map((b) => b.text)
    .join("\n");

  return JSON.parse(extractJson(text)) as T;
}
