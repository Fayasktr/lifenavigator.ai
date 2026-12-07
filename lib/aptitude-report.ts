export const aptitudeDomains = {
  numbers: 'Working with numbers',
  logic: 'Logical reasoning',
  evidence: 'Reading evidence',
} as const;

export type AptitudeDomain = keyof typeof aptitudeDomains;

export const quickAptitudeTest = {
  id: 'quick-reasoning-v1',
  title: 'Quick reasoning',
  href: '/aptitude/quick',
  access: 'free',
} as const;

export const coreAptitudeTest = {
  id: 'core-reasoning-v1',
  title: 'Core reasoning',
  href: '/aptitude/take',
  access: 'free',
} as const;

export const aptitudeTests = [quickAptitudeTest, coreAptitudeTest] as const;
export type AptitudeTestId = (typeof aptitudeTests)[number]['id'];

export function findAptitudeTest(id: unknown) {
  return aptitudeTests.find((test) => test.id === id);
}

export type AptitudeQuestion = {
  domain: AptitudeDomain;
  scenario: string;
  question: string;
  options: readonly [string, string, string, string];
};

export type AptitudeSkill = { id: AptitudeDomain; correct: number; total: number };
export type AptitudeReview = {
  domain: AptitudeDomain;
  question: string;
  scenario: string;
  selected: string;
  answer: string;
  explanation: string;
  correct: boolean;
};

export type AptitudeCoaching = {
  summary: string;
  nextSteps: Record<AptitudeDomain, string>;
};

export type AptitudeReport = {
  version: 1;
  testId: AptitudeTestId;
  correct: number;
  total: number;
  skills: AptitudeSkill[];
  review: AptitudeReview[];
  coaching: { status: 'ready'; content: AptitudeCoaching; model?: string } | { status: 'not_configured' | 'unavailable' };
};

const domains = Object.keys(aptitudeDomains);

export function isAptitudeCoaching(value: unknown): value is AptitudeCoaching {
  if (!value || typeof value !== 'object') return false;
  const coaching = value as AptitudeCoaching;
  const text = (value: unknown) => typeof value === 'string' && value.trim().length > 0 && value.length <= 240;
  return text(coaching.summary) && Boolean(coaching.nextSteps) && domains.every((id) => text(coaching.nextSteps[id as AptitudeDomain]));
}

export function isAptitudeReport(value: unknown): value is AptitudeReport {
  if (!value || typeof value !== 'object') return false;
  const report = value as AptitudeReport;
  return report.version === 1 && Boolean(findAptitudeTest(report.testId)) && Number.isInteger(report.total) && report.total > 0 &&
    Number.isInteger(report.correct) && report.correct >= 0 && report.correct <= report.total &&
    Array.isArray(report.skills) && report.skills.length === domains.length && report.skills.every((skill) =>
      skill && domains.includes(skill.id) && Number.isInteger(skill.total) && skill.total > 0 &&
      Number.isInteger(skill.correct) && skill.correct >= 0 && skill.correct <= skill.total,
    ) && Array.isArray(report.review) && report.review.length === report.total && report.review.every((item) =>
      item && domains.includes(item.domain) && typeof item.correct === 'boolean' &&
      [item.question, item.scenario, item.selected, item.answer, item.explanation].every((field) => typeof field === 'string'),
    ) && (report.coaching?.status === 'not_configured' || report.coaching?.status === 'unavailable' ||
      (report.coaching?.status === 'ready' && isAptitudeCoaching(report.coaching.content) &&
        (report.coaching.model === undefined || typeof report.coaching.model === 'string')));
}
