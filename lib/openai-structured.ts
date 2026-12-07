import 'server-only';

export function getOpenAISettings() {
  const key = process.env.OPENAI_API_KEY?.trim();
  const model = process.env.OPENAI_FEEDBACK_MODEL?.trim() || 'gpt-6-luna';
  return key ? { key, model } : null;
}

type StructuredRequest = NonNullable<ReturnType<typeof getOpenAISettings>> & {
  instructions: string;
  input: unknown;
  name: string;
  schema: Record<string, unknown>;
  maxOutputTokens: number;
  reasoningEffort?: 'none' | 'low';
  timeoutMs?: number;
};

export async function requestStructuredOutput(request: StructuredRequest) {
  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${request.key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model: request.model,
        instructions: request.instructions,
        input: JSON.stringify(request.input),
        reasoning: { effort: request.reasoningEffort ?? 'none' },
        store: false,
        max_output_tokens: request.maxOutputTokens,
        text: { format: { type: 'json_schema', name: request.name, strict: true, schema: request.schema } },
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(request.timeoutMs ?? 10000),
    });
    if (!response.ok) return null;
    const result = await response.json() as {
      status?: string;
      model?: string;
      output?: { content?: { type?: string; text?: string }[] }[];
    };
    if (result.status !== 'completed') return null;
    const output = result.output?.flatMap((item) => item.content ?? []).find((item) => item.type === 'output_text');
    if (typeof output?.text !== 'string') return null;
    const model = typeof result.model === 'string' && /^[a-z0-9_.:-]{1,100}$/i.test(result.model) ? result.model : request.model;
    return { content: JSON.parse(output.text) as unknown, model };
  } catch {
    return null;
  }
}
