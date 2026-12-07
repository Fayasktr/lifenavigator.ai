export const trackIds = ['engineering', 'design', 'data', 'product'] as const;
export type TrackId = (typeof trackIds)[number];

export const tracks = {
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
} satisfies Record<TrackId, { title: string; summary: string; project: string; tasks: string[][] }>;

export const questions: { title: string; options: Record<TrackId, string> }[] = [
  { title: 'Which kind of work pulls you in?', options: { engineering: 'Building something that works', design: 'Making a confusing experience easier', data: 'Finding the story behind the numbers', product: 'Deciding what a team should do next' } },
  { title: 'A project is stuck. What would you reach for first?', options: { engineering: 'A way to reproduce the problem', design: 'A conversation with someone using it', data: 'Measurements that show where things change', product: 'A clear goal and agreed priorities' } },
  { title: 'What would you happily spend a weekend learning?', options: { engineering: 'How to launch a small web app', design: 'How to design an interactive prototype', data: 'How to work with a messy dataset', product: 'How to test whether a product idea is worth building' } },
  { title: 'Which result would make you most proud?', options: { engineering: 'Shipping a reliable tool that solves a problem', design: 'Seeing someone use a flow I simplified', data: 'Finding evidence that changes a decision', product: 'Aligning a team around a useful outcome' } },
  { title: 'What kind of problem do you enjoy breaking down?', options: { engineering: 'Why a system behaves the way it does', design: 'Why a task feels hard to complete', data: 'Why two numbers tell different stories', product: 'Why a team keeps building the wrong thing' } },
  { title: 'Which portfolio piece would you want to show?', options: { engineering: 'A deployed application', design: 'A prototype and user research case study', data: 'A dashboard with a clear recommendation', product: 'A product experiment and the decision it informed' } },
  { title: 'Which role feels most natural in a group?', options: { engineering: 'The person who makes the solution work', design: 'The person who keeps the user in mind', data: 'The person who asks what the evidence shows', product: 'The person who makes the next step clear' } },
  { title: 'Which type of feedback helps you most?', options: { engineering: 'A code review with concrete improvements', design: 'Observing someone try the experience', data: 'A challenge to my assumptions or calculations', product: 'A discussion about whether we picked the right outcome' } },
];

export const paces = ['2–3 hours', '4–6 hours', '7+ hours'] as const;
export type Pace = (typeof paces)[number];
export type Assessment = { answers: TrackId[]; pace: Pace };

export const phases = [
  { title: 'Build the basics', months: 'Months 1–3' },
  { title: 'Make something real', months: 'Months 4–6' },
  { title: 'Get feedback', months: 'Months 7–9' },
  { title: 'Show your work', months: 'Months 10–12' },
];

export function rankTracks(answers: TrackId[]) {
  const scores: Record<TrackId, number> = { engineering: 0, design: 0, data: 0, product: 0 };
  for (const answer of answers) scores[answer]++;
  return [...trackIds].sort((a, b) => scores[b] - scores[a] || answers.indexOf(a) - answers.indexOf(b));
}

export function isAssessment(value: unknown): value is Assessment {
  if (!value || typeof value !== 'object') return false;
  const { answers, pace } = value as Assessment;
  return Array.isArray(answers) && answers.length === questions.length &&
    answers.every((answer) => trackIds.includes(answer)) && paces.includes(pace);
}
