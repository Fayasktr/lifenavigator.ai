import { summarizeInterests, type Assessment, type TrackId } from './career';

export type CareerEvaluation = {
  summary: string;
  evidence: { question: number; takeaway: string }[];
  activities: { path: TrackId; task: string }[];
  reflectionQuestion: string;
};

export type CareerEvaluationReport = {
  evaluation: CareerEvaluation;
  model: string;
};

export function assessmentFingerprint(assessment: Assessment) {
  return `${assessment.answers.join(',')}|${assessment.pace}`;
}

export function evaluationPaths(assessment: Assessment) {
  const { leading, close } = summarizeInterests(assessment.answers);
  return [...leading, ...close];
}

function isText(value: unknown, maxLength: number): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength &&
    !/(https?:\/\/|www\.|[<>\r\n])/i.test(value);
}

export function isCareerEvaluation(value: unknown, assessment: Assessment): value is CareerEvaluation {
  if (!value || typeof value !== 'object') return false;
  const { summary, evidence, activities, reflectionQuestion } = value as Partial<CareerEvaluation>;
  if (!isText(summary, 400) || !isText(reflectionQuestion, 180) ||
    !Array.isArray(evidence) || evidence.length !== 2 || !Array.isArray(activities)) return false;
  if (!evidence.every((item) => item && Number.isInteger(item.question) && item.question > 0 &&
    item.question <= assessment.answers.length && isText(item.takeaway, 200))) return false;

  const { leading, close } = summarizeInterests(assessment.answers);
  const [first, second] = evidence.map((item) => assessment.answers[item.question - 1]);
  if (evidence[0].question === evidence[1].question ||
    !leading.some((path) => path === first || path === second) ||
    (leading.length > 1 && (first === second || !leading.includes(first) || !leading.includes(second))) ||
    (close.length > 0 && leading.length === 1 && !close.some((path) => path === first || path === second)) ||
    (close.length === 0 && leading.length === 1 && first !== second)) return false;

  const paths = evaluationPaths(assessment);
  return activities.length === paths.length &&
    new Set(activities.map((item) => item?.path)).size === paths.length &&
    activities.every((item) => item && paths.includes(item.path) && isText(item.task, 240));
}

export function isCareerEvaluationReport(value: unknown, assessment: Assessment): value is CareerEvaluationReport {
  if (!value || typeof value !== 'object') return false;
  const { model, evaluation } = value as Partial<CareerEvaluationReport>;
  return typeof model === 'string' && /^[a-z0-9_.:-]{1,100}$/i.test(model) && isCareerEvaluation(evaluation, assessment);
}
