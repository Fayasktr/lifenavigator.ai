import { beyondTechQuestions, beyondTechTrackIds, beyondTechTracks } from './careers-beyond-tech';

const techTrackIds = ['engineering', 'design', 'data', 'product'] as const;
type TechTrackId = (typeof techTrackIds)[number];
export const trackIds = [...techTrackIds, ...beyondTechTrackIds] as const;
export type TrackId = (typeof trackIds)[number];

type Track = {
  title: string;
  summary: string;
  project: string;
  tasks: readonly (readonly string[])[];
  source?: { label: string; href: string };
};

export const tracks: Record<TrackId, Track> = {
  engineering: {
    title: 'Software engineering',
    summary: 'Build useful software, reason through technical trade-offs, and ship work people can try.',
    project: 'A live web app with authentication, a database, and a clear setup guide.',
    tasks: [
      ['Build and publish a small responsive webpage', 'Practice Git and explain a piece of code you wrote'],
      ['Build an API backed by a database', 'Add tests for the main user flow'],
      ['Deploy a full-stack project and document trade-offs', 'Ask a developer to review your project'],
      ['Turn the project into a portfolio case study', 'Practice a technical interview and apply to five roles'],
    ],
  },
  design: {
    title: 'Product design',
    summary: 'Understand what people need and turn your research into simple, usable experiences.',
    project: 'A tested prototype and a case study that shows how user feedback changed the design.',
    tasks: [
      ['Audit the usability of an app you use', 'Learn the basics of layout, typography, and accessibility'],
      ['Interview three people about a common problem', 'Prototype a solution and run usability sessions'],
      ['Refine your design and document the iterations', 'Get a portfolio critique from a designer'],
      ['Publish an evidence-led design case study', 'Practice presenting your work and apply to five roles'],
    ],
  },
  data: {
    title: 'Data analytics',
    summary: 'Find patterns, ask better questions, and turn evidence into clear decisions.',
    project: 'A reproducible analysis and dashboard that answer a real question with open data.',
    tasks: [
      ['Clean a public dataset and document its limitations', 'Practice joins, aggregations, and window functions'],
      ['Answer a specific question with your dataset', 'Build a dashboard with accessible chart labels'],
      ['Write a short recommendation with supporting evidence', 'Ask an analyst to review your assumptions'],
      ['Publish your analysis, source data links, and reproducible steps', 'Practice an analytics case and apply to five roles'],
    ],
  },
  product: {
    title: 'Product management',
    summary: 'Shape what a team should build by balancing user needs, evidence, and constraints.',
    project: 'A product case study with customer interviews, a prioritized plan, and a measurement strategy.',
    tasks: [
      ['Write a teardown of a product you know', 'Choose a user problem and define a success metric'],
      ['Interview three potential users and synthesize findings', 'Prioritize possible solutions and explain your trade-offs'],
      ['Run a small experiment and summarize the outcome', 'Ask a product manager to review your case'],
      ['Publish your product case study', 'Practice a product interview and apply to five roles'],
    ],
  },
  ...beyondTechTracks,
};

type InterestQuestion<T extends TrackId> = { title: string; options: Record<T, string> };

const techQuestions: readonly InterestQuestion<TechTrackId>[] = [
  {
    title: 'A library wants to offer online room bookings. Which task appeals to you?',
    options: {
      engineering: 'Build the part that records a booking and prevents double bookings.',
      design: 'Sketch a booking screen people can find their way around.',
      data: 'Compare booking records to see when people request rooms.',
      product: 'Talk with staff and visitors to decide what the first version should cover.',
    },
  },
  {
    title: 'People stop partway through signing up for a class. What would you explore?',
    options: {
      engineering: 'Recreate the steps that cause the form to stop working.',
      design: 'Watch someone try the form and see where the instructions confuse them.',
      data: 'Compare sign-up attempts to find the step where people usually leave.',
      product: 'Gather the different issues and decide with the team which to address first.',
    },
  },
  {
    title: 'Your group has an afternoon to try an idea for a study planner. What would you take on?',
    options: {
      engineering: 'Make a working reminder that can be set and edited.',
      design: 'Draw two ways to see upcoming study sessions and ask people to try them.',
      data: 'Look through a set of study logs for common gaps in people’s plans.',
      product: 'Choose one problem for the group to test and agree what would count as progress.',
    },
  },
  {
    title: 'A neighborhood group wants to waste less food. Which task interests you?',
    options: {
      engineering: 'Put together a simple tool that records available food for pickup.',
      design: 'Try different ways of showing pickup details so people can scan them quickly.',
      data: 'Compare records of leftover food to see what is being wasted and when.',
      product: 'Talk to donors and volunteers to decide where the group can help most.',
    },
  },
  {
    title: 'An event registration tool has been running for a month. Which question would you explore?',
    options: {
      engineering: 'What causes confirmation emails to arrive late?',
      design: 'How easily can someone tell whether their registration is complete?',
      data: 'Which events have the largest gap between registrations and attendance?',
      product: 'Which change would be most useful given the organizers’ limited time?',
    },
  },
  {
    title: 'A team is showing an improved website. Which part would you like to prepare?',
    options: {
      engineering: 'A demonstration of how the new feature works behind the scenes.',
      design: 'A walkthrough of how an example visitor uses the updated site.',
      data: 'A chart that shows what changed in how people use the site.',
      product: 'An explanation of why the team chose this problem and what it will do next.',
    },
  },
  {
    title: 'People keep asking a volunteer group the same questions. What would you try?',
    options: {
      engineering: 'Build a searchable page that makes answers easy to update.',
      design: 'Test a few labels and layouts with people looking for answers.',
      data: 'Group past messages to see which questions come up most often.',
      product: 'Decide with the group which questions to address first and how to tell if it helped.',
    },
  },
  {
    title: 'You could try one short guided project. Which would you choose?',
    options: {
      engineering: 'Make a page that saves and displays a reading list.',
      design: 'Plan and test how people would add a book to a reading list.',
      data: 'Use a set of reading records to answer a question about habits.',
      product: 'Interview readers and choose what a reading-list tool should do first.',
    },
  },
];

export const paces = ['2–3 hours', '4–6 hours', '7+ hours'] as const;
export const minWeeklyHours = 1;
export const maxWeeklyHours = 8;
export type Pace = (typeof paces)[number] | number;

export function isWeeklyHours(value: unknown): value is number {
  return typeof value === 'number' && Number.isInteger(value) && value >= minWeeklyHours && value <= maxWeeklyHours;
}

export function parseWeeklyHours(value: string): number | undefined {
  const hours = Number(value);
  return /^\d+$/.test(value) && isWeeklyHours(hours) ? hours : undefined;
}

export function isPace(value: unknown): value is Pace {
  return isWeeklyHours(value) || paces.some((pace) => pace === value);
}

export function formatWeeklyPace(pace: Pace): string {
  return typeof pace === 'string' ? pace : `${pace} ${pace === 1 ? 'hour' : 'hours'}`;
}
export type Assessment = { answers: TrackId[]; pace: Pace };

export const careerAreas = {
  technology: { title: 'Technology', description: 'Software engineering, product design, data analytics, and product management.' },
  public: { title: 'Medicine, law, and IPS', description: 'Explore work in medicine, legal practice, and the Indian Police Service.' },
} as const;

export type CareerArea = keyof typeof careerAreas;
export const assessmentQuestionCount = techQuestions.length;

export function isCareerArea(value: unknown): value is CareerArea {
  return value === 'technology' || value === 'public';
}

export function assessmentArea(answers: readonly TrackId[]): CareerArea {
  return techTrackIds.some((id) => id === answers[0]) ? 'technology' : 'public';
}

export function assessmentTracks(area: CareerArea): readonly TrackId[] {
  return area === 'technology' ? techTrackIds : beyondTechTrackIds;
}

export function isAssessmentAnswer(value: unknown, area: CareerArea): value is TrackId {
  return assessmentTracks(area).some((id) => id === value);
}

function orderQuestion<T extends TrackId>(
  questions: readonly InterestQuestion<T>[], ids: readonly T[], index: number,
) {
  const question = questions[index];
  return {
    title: question.title,
    choices: ids.map((_, position) => {
      const id = ids[(position + index) % ids.length];
      return { value: id, label: question.options[id] };
    }),
  };
}

export function assessmentQuestion(area: CareerArea, index: number) {
  return area === 'technology'
    ? orderQuestion(techQuestions, techTrackIds, index)
    : orderQuestion(beyondTechQuestions, beyondTechTrackIds, index);
}

export const phases = [
  { title: 'Build the basics', months: 'Months 1–3' },
  { title: 'Make something real', months: 'Months 4–6' },
  { title: 'Get feedback', months: 'Months 7–9' },
  { title: 'Show your work', months: 'Months 10–12' },
];

export const beyondTechPhases = [
  { title: 'Learn about the role', months: 'Step 1' },
  { title: 'Try a sample activity', months: 'Step 2' },
  { title: 'Get a first-hand view', months: 'Step 3' },
  { title: 'Plan your next step', months: 'Step 4' },
];

export function summarizeInterests(answers: readonly TrackId[]) {
  const counts: Record<TrackId, number> = { engineering: 0, design: 0, data: 0, product: 0, medicine: 0, law: 0, ips: 0 };
  for (const answer of answers) counts[answer]++;
  const highest = Math.max(...Object.values(counts));
  return {
    leading: trackIds.filter((id) => highest > 0 && counts[id] === highest),
    close: trackIds.filter((id) => counts[id] > 0 && counts[id] === highest - 1),
    counts,
  };
}

export function rankTracks(answers: readonly TrackId[]) {
  const { counts } = summarizeInterests(answers);
  return [...trackIds].sort((a, b) => counts[b] - counts[a] || answers.indexOf(a) - answers.indexOf(b));
}

export function resolveRoadmapTrack(
  requestedTrack: string | null,
  leading: readonly TrackId[],
  progress: Readonly<Record<string, boolean>> = {},
): TrackId | undefined {
  const selected = trackIds.find((track) => track === requestedTrack);
  if (selected) return selected;
  if (leading.length > 0) return leading.length === 1 ? leading[0] : undefined;

  const milestones = Object.entries(progress);
  const started = trackIds.filter((track) => milestones.some(([key, checked]) => checked && key.startsWith(`${track}-`)));
  return started.length === 1 ? started[0] : undefined;
}

export function isAssessment(value: unknown): value is Assessment {
  if (!value || typeof value !== 'object') return false;
  const { answers, pace } = value as Assessment;
  if (!Array.isArray(answers) || answers.length !== assessmentQuestionCount || !isPace(pace)) return false;
  const area = assessmentArea(answers);
  return answers.every((answer) => isAssessmentAnswer(answer, area));
}
