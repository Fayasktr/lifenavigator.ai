import 'server-only';

import { aptitudeDomains, isAptitudeCoaching, type AptitudeCoaching, type AptitudeReport } from './aptitude-report';

const instructions = `You are a practice coach for LifeNavigator. The app has scored a short exercise with an answer key. Use the supplied counts and explanations as your only evidence about this attempt. Do not recalculate or change scores. In the summary, describe this attempt in one plain sentence. For each domain, give one specific exercise the learner could do in about five minutes. For domains with missed items, target a method described in those explanations. For a fully correct domain, suggest a small transfer exercise. A domain with one question supports only item-level feedback. Avoid guessing why a learner missed an item. Avoid personality labels, rankings, job or education predictions, diagnoses, and claims of general aptitude. Do not add links, markdown, scores, or personal information. Keep each field under 240 characters.`;

type ScoredReport = Omit<AptitudeReport, 'coaching'>;
const cache = new Map<string, Promise<AptitudeCoaching | null>>();
let quota = { window: -1, used: 0 };

async function requestCoaching(key: string, model: string, report: ScoredReport): Promise<AptitudeCoaching | null> {
  try {
    const response = await fetch('https://api.openai.com/v1/responses', {
      method: 'POST',
      headers: { Authorization: `Bearer ${key}`, 'Content-Type': 'application/json' },
      body: JSON.stringify({
        model,
        instructions,
        reasoning: { effort: 'none' },
        input: JSON.stringify({
          skills: report.skills.map((skill) => ({ ...skill, label: aptitudeDomains[skill.id] })),
          missed: report.review.filter((item) => !item.correct).map(({ domain, explanation }) => ({ domain, explanation })),
        }),
        store: false,
        max_output_tokens: 450,
        text: { format: {
          type: 'json_schema', name: 'aptitude_coaching', strict: true,
          schema: {
            type: 'object', additionalProperties: false, required: ['summary', 'nextSteps'],
            properties: {
              summary: { type: 'string' },
              nextSteps: {
                type: 'object', additionalProperties: false, required: ['numbers', 'logic', 'evidence'],
                properties: { numbers: { type: 'string' }, logic: { type: 'string' }, evidence: { type: 'string' } },
              },
            },
          },
        } },
      }),
      cache: 'no-store',
      signal: AbortSignal.timeout(6500),
    });
    if (!response.ok) return null;
    const result = await response.json();
    const output = result.output?.flatMap((item: { content?: { type: string; text?: string }[] }) => item.content ?? [])
      .find((item: { type: string }) => item.type === 'output_text');
    if (result.status !== 'completed' || typeof output?.text !== 'string') return null;
    const coaching: unknown = JSON.parse(output.text);
    return isAptitudeCoaching(coaching) ? coaching : null;
  } catch {
    return null;
  }
}

export async function generateAptitudeCoaching(report: ScoredReport): Promise<AptitudeReport['coaching']> {
  const key = process.env.OPENAI_API_KEY?.trim();
  if (!key) return { status: 'not_configured' };

  // A pattern has one bit per question. Requests with the same misses use the same evidence and share a model call.
  const model = process.env.OPENAI_FEEDBACK_MODEL?.trim() || 'gpt-6-luna';
  const pattern = `${report.testId}:${report.review.map((item) => item.correct ? '1' : '0').join('')}`;
  let pending = cache.get(pattern);
  if (!pending) {
    const window = Math.floor(Date.now() / 60_000);
    if (window !== quota.window) quota = { window, used: 0 };
    if (quota.used >= 12) return { status: 'unavailable' };
    quota.used++;
    pending = requestCoaching(key, model, report);
    cache.set(pattern, pending);
  }

  const content = await pending;
  if (content) return { status: 'ready', content, model };
  if (cache.get(pattern) === pending) cache.delete(pattern);
  return { status: 'unavailable' };
}
