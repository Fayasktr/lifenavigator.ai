import 'server-only';

import { assessmentArea, assessmentQuestion, careerAreas, summarizeInterests, tracks, type Assessment } from './career';
import { assessmentFingerprint, evaluationPaths, isCareerEvaluation, type CareerEvaluationReport } from './career-evaluation-report';
import { getOpenAISettings, requestStructuredOutput } from './openai-structured';

const instructions = `You are a career exploration coach. Evaluate the pattern of activities the learner chose, using the supplied answer text and track counts as your only evidence. Explain what the pattern suggests about work the learner might enjoy trying next.
Return a short plain-language summary, exactly two evidence entries tied to distinct question numbers, one beginner-friendly activity of about 20 minutes per candidate path, and one reflection question that helps the learner compare work they would actually enjoy.
If paths are tied for the lead, represent the tie neutrally and cite two different leading paths. If one path leads and another is one pick behind, cite one choice from the leading path and one from a close path. Otherwise, cite two choices for the leading path. An activity should be doable without qualifications, special equipment, private information, or real cases. Use fictional or public examples. Keep the suggested workload in the context of the learner's availability.
Use the given candidate paths only. Do not infer ability, personality, hiring suitability, admission eligibility, or likelihood of exam success. Do not give medical or legal advice or policing tactics. Do not invent facts about the learner, change the counts or ranking, or add links, markdown, or credentials. Keep the summary under 400 characters, each takeaway under 200, each activity under 240, and the reflection question under 180.`;

const cache = new Map<string, { expires: number; pending: Promise<CareerEvaluationReport | null> }>();
let usage = { window: -1, count: 0 };

export async function evaluateCareer(assessment: Assessment) {
  const settings = getOpenAISettings();
  if (!settings) return { status: 'not_configured' } as const;

  const key = `${settings.model}|${assessmentFingerprint(assessment)}`;
  const now = Date.now();
  const cached = cache.get(key);
  if (cached && cached.expires > now) {
    const report = await cached.pending;
    return report ? { status: 'ready', report } as const : { status: 'unavailable' } as const;
  }
  const window = Math.floor(now / 60000);
  if (usage.window !== window) usage = { window, count: 0 };
  if (usage.count >= 12) return { status: 'busy' } as const;
  usage.count++;

  const area = assessmentArea(assessment.answers);
  const { counts, leading, close } = summarizeInterests(assessment.answers);
  const paths = evaluationPaths(assessment);
  const selected = assessment.answers.map((path, index) => {
    const question = assessmentQuestion(area, index);
    return { number: index + 1, scenario: question.title, activity: question.choices.find((choice) => choice.value === path)?.label, path };
  });
  const pending = requestStructuredOutput({
    ...settings,
    name: 'career_interest_evaluation',
    instructions,
    input: {
      area: careerAreas[area].title,
      weeklyAvailability: assessment.pace,
      leading,
      close,
      candidates: paths.map((path) => ({ path, title: tracks[path].title, picks: counts[path] })),
      selected,
    },
    maxOutputTokens: 900,
    schema: {
      type: 'object', additionalProperties: false, required: ['summary', 'evidence', 'activities', 'reflectionQuestion'],
      properties: {
        summary: { type: 'string' },
        evidence: {
          type: 'array', items: {
            type: 'object', additionalProperties: false, required: ['question', 'takeaway'],
            properties: { question: { type: 'integer' }, takeaway: { type: 'string' } },
          },
        },
        activities: {
          type: 'array', items: {
            type: 'object', additionalProperties: false, required: ['path', 'task'],
            properties: { path: { type: 'string', enum: paths }, task: { type: 'string' } },
          },
        },
        reflectionQuestion: { type: 'string' },
      },
    },
  }).then((response) => response && isCareerEvaluation(response.content, assessment)
    ? { evaluation: response.content, model: response.model }
    : null);
  for (const [entry, value] of cache) {
    if (value.expires <= now || cache.size >= 128) cache.delete(entry);
  }
  cache.set(key, { expires: now + 30 * 60000, pending });
  const report = await pending;
  if (report) return { status: 'ready', report } as const;
  if (cache.get(key)?.pending === pending) cache.delete(key);
  return { status: 'unavailable' } as const;
}
