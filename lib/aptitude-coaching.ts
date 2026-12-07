import 'server-only';

import { aptitudeDomains, isAptitudeCoaching, type AptitudeCoaching, type AptitudeReport } from './aptitude-report';
import { getOpenAISettings, requestStructuredOutput } from './openai-structured';

const instructions = `You are a practice coach for LifeNavigator. The app grades the submitted exercise. Evaluate this attempt using only the topic counts, question text, selected and correct answers, and explanations provided. Keep the score unchanged.
Write one plain sentence that describes this attempt. For each domain, give one specific exercise the learner can do in about five minutes. If there are missed questions, use at least one actual missed item and the method in its explanation to choose the exercise. For a fully correct domain, suggest applying the same method in a slightly different scenario. Treat a domain with one question as a single observation. Keep each field under 240 characters.
Do not guess why a learner chose an answer, infer personality or career fit, diagnose, rank learners, add a score, predict school or job performance, or include links or markdown.`;

type ScoredReport = Omit<AptitudeReport, 'coaching'>;
type ReadyCoaching = { content: AptitudeCoaching; model: string };
const cache = new Map<string, { expires: number; pending: Promise<ReadyCoaching | null> }>();
let quota = { window: -1, used: 0 };

export async function generateAptitudeCoaching(report: ScoredReport): Promise<AptitudeReport['coaching']> {
  const settings = getOpenAISettings();
  if (!settings) return { status: 'not_configured' };

  const pattern = JSON.stringify([settings.model, report.testId, ...report.review.map((item) => item.selected)]);
  const now = Date.now();
  let entry = cache.get(pattern);
  if (!entry || entry.expires <= now) {
    const window = Math.floor(now / 60000);
    if (window !== quota.window) quota = { window, used: 0 };
    if (quota.used >= 12) return { status: 'unavailable' };
    quota.used++;

    const pending = requestStructuredOutput({
      ...settings,
      name: 'aptitude_coaching',
      instructions,
      input: {
        skills: report.skills.map((skill) => ({ ...skill, label: aptitudeDomains[skill.id] })),
        questions: report.review.map(({ domain, question, scenario, selected, answer, explanation, correct }) =>
          ({ domain, question, scenario, selected, answer, explanation, correct })),
      },
      maxOutputTokens: 450,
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
    }).then((result) => result && isAptitudeCoaching(result.content)
      ? { content: result.content, model: result.model }
      : null);
    for (const [key, cached] of cache) {
      if (cached.expires <= now || cache.size >= 128) cache.delete(key);
    }
    entry = { expires: now + 30 * 60000, pending };
    cache.set(pattern, entry);
  }
  const result = await entry.pending;
  if (result) return { status: 'ready', ...result };
  if (cache.get(pattern) === entry) cache.delete(pattern);
  return { status: 'unavailable' };
}
