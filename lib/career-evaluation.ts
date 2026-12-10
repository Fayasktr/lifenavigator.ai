import 'server-only';

import { formatWeeklyPace, assessmentArea, assessmentQuestion, assessmentTracks, careerAreas, summarizeInterests, tracks, type Assessment } from './career';
import { assessmentFingerprint, careerBranches, careerMapVersion, isCareerEvaluation, maxCareerPaths, type CareerEvaluationReport } from './career-evaluation-report';
import { getOpenAISettings, requestStructuredOutput } from './openai-structured';

const instructions = `ROLE
You are a career exploration coach. Compare the kinds of work the learner might enjoy trying, based only on their selected activities and the supplied candidate list.

ORDER
Return exactly the requested number of unique paths. Include all leading and one-pick-behind paths. Put one of the supplied leading paths first as the suggested starting point. If there is a tie, acknowledge it in the summary and explain why the first activity is a practical first activity. Preserve the tie as an interest result. Order the remaining paths by how directly the selected activities support exploring them. Use study pace to size activities, never as evidence of interest. Use plain language like “first activity to try”, not “starting experience”. The activity should not require prior work experience.

EVIDENCE AND BRANCHES
For each path, give a one-sentence rationale and cite one or two distinct selected question numbers whose path matches that exact recommendation. With zero picks for a path, return an empty evidence array and describe it as a comparison option. Use two or three distinct branch names copied exactly from that candidate's branch list. Choose branches that connect to the evidence or help the learner compare the work. These are areas of work to explore.

OUTPUT
Give a short summary, one beginner-friendly activity of about 20 minutes per path, and a reflection question that helps compare the work. Use fictional or public examples with no need for credentials, special equipment, private information, or real cases. Use plain text. Keep the summary under 400 characters, each rationale under 260, each activity under 240, and the reflection question under 180. Keep the supplied counts unchanged. Avoid percentages or confidence scores, ability or personality judgments, hiring or admissions claims, medical or legal advice, policing tactics, invented information, links, and markdown.`;

const cache = new Map<string, { expires: number; pending: Promise<CareerEvaluationReport | null> }>();
let usage = { window: -1, count: 0 };

export async function evaluateCareer(assessment: Assessment) {
  const settings = getOpenAISettings();
  if (!settings) return { status: 'not_configured' } as const;

  const key = `${careerMapVersion}|${settings.model}|${assessmentFingerprint(assessment)}`;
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
  const paths = assessmentTracks(area);
  const recommendationCount = Math.min(paths.length, maxCareerPaths);
  const selected = assessment.answers.map((path, index) => {
    const question = assessmentQuestion(area, index);
    return { number: index + 1, scenario: question.title, activity: question.choices.find((choice) => choice.value === path)?.label, path };
  });
  const pending = requestStructuredOutput({
    ...settings,
    name: 'career_path_map',
    instructions,
    input: {
      area: careerAreas[area].title,
      weeklyAvailability: formatWeeklyPace(assessment.pace),
      leading,
      close,
      recommendationCount,
      candidates: paths.map((path) => ({ path, title: tracks[path].title, picks: counts[path], branches: careerBranches[path] })),
      selected,
    },
    maxOutputTokens: 1800,
    reasoningEffort: 'low',
    timeoutMs: 18000,
    schema: {
      type: 'object', additionalProperties: false, required: ['summary', 'recommendations', 'reflectionQuestion'],
      properties: {
        summary: { type: 'string' },
        recommendations: {
          type: 'array', items: {
            type: 'object', additionalProperties: false, required: ['path', 'rationale', 'evidence', 'branches', 'activity'],
            properties: {
              path: { type: 'string', enum: paths },
              rationale: { type: 'string' },
              evidence: { type: 'array', items: { type: 'integer' } },
              branches: { type: 'array', items: { type: 'string', enum: paths.flatMap((path) => careerBranches[path]) } },
              activity: { type: 'string' },
            },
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
