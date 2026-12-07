import { assessmentArea, assessmentTracks, summarizeInterests, type Assessment, type TrackId } from './career';

export const careerMapVersion = 2;
export const minCareerPaths = 3;
export const maxCareerPaths = 5;

export const careerBranches: Record<TrackId, readonly string[]> = {
  engineering: ['Web interfaces', 'Backend systems', 'Software testing'],
  design: ['User research', 'Interaction design', 'Accessibility'],
  data: ['Data cleaning', 'Reporting and dashboards', 'Experiment analysis'],
  product: ['Customer discovery', 'Prioritization', 'Product experiments'],
  medicine: ['Patient communication', 'Clinical teamwork', 'Community health'],
  law: ['Legal research', 'Case preparation', 'Dispute resolution'],
  ips: ['Community engagement', 'Public safety coordination', 'Police administration'],
};

export type CareerRecommendation = {
  path: TrackId;
  rationale: string;
  evidence: number[];
  branches: string[];
  activity: string;
};

export type CareerEvaluation = {
  summary: string;
  recommendations: CareerRecommendation[];
  reflectionQuestion: string;
};

export type CareerEvaluationReport = {
  evaluation: CareerEvaluation;
  model: string;
};

export function assessmentFingerprint(assessment: Assessment) {
  return `${assessment.answers.join(',')}|${assessment.pace}`;
}

function isText(value: unknown, maxLength: number): value is string {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength &&
    !/(https?:\/\/|www\.|[<>\r\n])/i.test(value);
}

export function isCareerEvaluation(value: unknown, assessment: Assessment): value is CareerEvaluation {
  if (!value || typeof value !== 'object') return false;
  const { summary, recommendations, reflectionQuestion } = value as Partial<CareerEvaluation>;
  if (!isText(summary, 400) || !isText(reflectionQuestion, 180) ||
    !Array.isArray(recommendations) || recommendations.length < minCareerPaths || recommendations.length > maxCareerPaths) return false;

  const eligible = assessmentTracks(assessmentArea(assessment.answers));
  const { leading, close, counts } = summarizeInterests(assessment.answers);
  const paths = new Set(recommendations.map((item) => item?.path));
  if (recommendations.length !== Math.min(eligible.length, maxCareerPaths) ||
    paths.size !== recommendations.length || !leading.includes(recommendations[0]?.path) ||
    ![...leading, ...close].every((path) => paths.has(path))) return false;

  return recommendations.every((item) => {
    if (!item || !eligible.includes(item.path) || !isText(item.rationale, 260) || !isText(item.activity, 240)) return false;
    const { path, evidence, branches } = item;
    // A path with no selections is an option to explore and has no answer citation.
    const maxEvidence = Math.min(2, counts[path]);
    if (!Array.isArray(evidence) || evidence.length < (counts[path] > 0 ? 1 : 0) || evidence.length > maxEvidence ||
      new Set(evidence).size !== evidence.length ||
      !evidence.every((question) => Number.isInteger(question) && assessment.answers[question - 1] === path)) return false;
    return Array.isArray(branches) && branches.length >= 2 && branches.length <= careerBranches[path].length &&
      new Set(branches).size === branches.length && branches.every((branch) => careerBranches[path].includes(branch));
  });
}

export function isCareerEvaluationReport(value: unknown, assessment: Assessment): value is CareerEvaluationReport {
  if (!value || typeof value !== 'object') return false;
  const { model, evaluation } = value as Partial<CareerEvaluationReport>;
  return typeof model === 'string' && /^[a-z0-9_.:-]{1,100}$/i.test(model) && isCareerEvaluation(evaluation, assessment);
}
