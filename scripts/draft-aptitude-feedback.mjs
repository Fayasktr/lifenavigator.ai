const instructions = `You write practice suggestions for LifeNavigator, a career exploration tool. The practice has three independent domains with three original multiple-choice questions each. The app scores every answer against a fixed key. Your job is to draft one short, specific follow-up exercise for each possible score from 0 to 3 within each domain.

Use everyday language and an encouraging, neutral tone. For 0 or 1, give a concrete first step that rehearses a basic method. For 2, give a way to review a missed step or transfer the method to a similar problem. For 3, offer a slightly harder application. Use the listed question concepts and give one action that can be done in about five minutes. Keep each suggestion to one or two sentences under 180 characters.

Never infer ability, personality, readiness, career fit, diagnosis, rank, or likely job performance from a short score. Do not change scores, invent norm groups, address sensitive traits, or claim to know which item a person missed. Return the twelve suggestions in the supplied JSON schema, ordered by score within each domain.`;

const domains = ['numbers', 'logic', 'evidence'];
const listSchema = { type: 'array', minItems: 4, maxItems: 4, items: { type: 'string' } };
const apiKey = process.env.OPENAI_API_KEY;

if (!apiKey) {
  console.error('Set OPENAI_API_KEY in your terminal or .env.local to draft feedback.');
  process.exit(1);
}

try {
  const response = await fetch('https://api.openai.com/v1/responses', {
    method: 'POST',
    headers: { Authorization: `Bearer ${apiKey}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: process.env.OPENAI_FEEDBACK_MODEL || 'gpt-5-mini',
      instructions,
      input: 'Numbers: rates with different denominators, combining work rates, time and units. Logic: dependencies, necessary conditions, applying several constraints. Evidence: samples and generalization, comparing two explanations, clarifying a success criterion.',
      store: false,
      max_output_tokens: 2400,
      text: { format: {
        type: 'json_schema',
        name: 'aptitude_feedback',
        strict: true,
        schema: {
          type: 'object',
          properties: { numbers: listSchema, logic: listSchema, evidence: listSchema },
          required: domains,
          additionalProperties: false,
        },
      } },
    }),
    signal: AbortSignal.timeout(90000),
  });

  if (!response.ok) throw new Error(`OpenAI returned HTTP ${response.status}.`);
  const result = await response.json();
  const output = result.output?.flatMap((item) => item.content ?? []).find((item) => item.type === 'output_text');
  if (result.status !== 'completed' || !output) throw new Error('OpenAI did not return a complete feedback draft.');

  const draft = JSON.parse(output.text);
  if (!draft || Object.keys(draft).length !== domains.length || !domains.every((key) =>
    Array.isArray(draft[key]) && draft[key].length === 4 &&
    draft[key].every((text) => typeof text === 'string' && text.trim().length > 0 && text.length <= 180),
  )) throw new Error('Feedback must provide four short suggestions for every practice domain.');

  console.log(JSON.stringify(draft, null, 2));
} catch (error) {
  console.error(error instanceof SyntaxError ? 'OpenAI returned an invalid feedback draft.' : error.message);
  process.exitCode = 1;
}
