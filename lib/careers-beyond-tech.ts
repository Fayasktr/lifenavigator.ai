export const beyondTechTrackIds = ['medicine', 'law', 'ips'] as const;
export type BeyondTechTrackId = (typeof beyondTechTrackIds)[number];

type InterestQuestion = { title: string; options: Record<BeyondTechTrackId, string> };

export const beyondTechQuestions: readonly InterestQuestion[] = [
  {
    title: 'A community centre sets up a career day. Which activity would you try?',
    options: {
      medicine: 'Read a sample patient conversation and think of two follow-up questions.',
      law: 'Read both sides of a fictional dispute and outline their main arguments.',
      ips: 'Read notes from a residents’ meeting and choose a safety concern to follow up on.',
    },
  },
  {
    title: 'A group is preparing for a neighbourhood fair. Which task appeals to you?',
    options: {
      medicine: 'Sketch what a clinician might ask a visitor who comes to the health desk.',
      law: 'Summarise what the organisers and the venue each promise in a sample agreement.',
      ips: 'Outline how event organisers and local safety teams could share updates with residents.',
    },
  },
  {
    title: 'A library group has an hour to study a fictional case. What would you pick?',
    options: {
      medicine: 'Organise the details a patient reports before a clinician sees them.',
      law: 'Sort the details of a dispute into facts both sides agree on and claims they contest.',
      ips: 'Compare reports about a neighbourhood safety concern and list the facts to check.',
    },
  },
  {
    title: 'A local college is hosting a panel. Which topic would you ask about?',
    options: {
      medicine: 'How a doctor explains an unfamiliar idea to a worried patient.',
      law: 'How a lawyer helps someone understand the choices in a disagreement.',
      ips: 'How an IPS officer works with residents and local agencies on a shared safety problem.',
    },
  },
  {
    title: 'A workshop is about handling private information. Which case would you discuss?',
    options: {
      medicine: 'What a care team needs to consider before sharing details from a fictional patient’s notes.',
      law: 'How a lawyer could explain confidentiality to someone seeking help in a fictional dispute.',
      ips: 'How a police team could keep residents informed in a fictional case while respecting privacy.',
    },
  },
  {
    title: 'You have ten minutes to explain one idea to a school group. What would you choose?',
    options: {
      medicine: 'Use a diagram to explain how a body system works.',
      law: 'Use a short example to explain the reasoning in a court decision.',
      ips: 'Use a neighbourhood example to explain how police and civic groups work together.',
    },
  },
  {
    title: 'A student team wants to learn from feedback. Which set would you review?',
    options: {
      medicine: 'Comments from a simulated clinic visit about how clearly the team listened and explained.',
      law: 'Feedback from a mock hearing about how well each side supported its argument.',
      ips: 'Feedback from a simulated police–community meeting about how concerns were heard and recorded.',
    },
  },
  {
    title: 'You can pick one short guided project. Which would you take on?',
    options: {
      medicine: 'Create a plain-language guide to a fictional patient’s first clinic visit.',
      law: 'Write a short brief that explains the issue and both sides of a fictional case.',
      ips: 'Summarise a fictional residents’ meeting and suggest ways to report back on safety concerns.',
    },
  },
];

type TaskPair = [string, string];
type ExplorationTrack = {
  title: string;
  summary: string;
  project: string;
  tasks: [TaskPair, TaskPair, TaskPair, TaskPair];
  source: { label: string; href: string };
};

export const beyondTechTracks = {
  medicine: {
    title: 'Medicine (doctor)',
    summary: 'Explore patient communication, human biology, and how doctors work with care teams in India.',
    project: 'A brief guide to a fictional clinic visit that explains what a patient and care team do.',
    tasks: [
      ['Read the introduction to the National Medical Commission’s MBBS curriculum', 'List questions about medical study for a doctor or medical student'],
      ['Explain one basic biology concept using an open textbook', 'Draft a guide to a fictional visit using plain language'],
      ['Ask a classmate which parts of your guide are easy to understand', 'Talk to a medical student about a typical week or read a university student account'],
      ['Update the guide based on feedback', 'Record what you enjoyed and what to explore about medical education next'],
    ],
    source: {
      label: 'National Medical Commission MBBS curriculum',
      href: 'https://nmc.org.in/rules-regulation-nmc/33/file#page=3',
    },
  },
  law: {
    title: 'Law (lawyer)',
    summary: 'Explore how lawyers read rules, compare arguments, and communicate options in India.',
    project: 'A one-page brief that explains the issues, arguments, and unanswered questions in a fictional dispute.',
    tasks: [
      ['Read the Bar Council of India’s legal education notices', 'Find the published course information for two Indian law programs'],
      ['Separate agreed facts from claims in a fictional case', 'Write a short argument for each side using the case materials'],
      ['Ask a classmate which claims need better support', 'Speak with a law student or watch a public university moot court recording'],
      ['Revise your brief with clearer reasoning', 'Record which legal tasks interested you and what to learn about law study next'],
    ],
    source: {
      label: 'Bar Council of India legal education',
      href: 'https://www.barcouncilofindia.org/info/notifications/le',
    },
  },
  ips: {
    title: 'Indian Police Service (IPS)',
    summary: 'Explore public safety leadership, community communication, and coordination in India’s civil services.',
    project: 'A short brief showing how a fictional community safety concern was heard and how residents could receive updates.',
    tasks: [
      ['Read the UPSC overview of the Civil Services Examination', 'Find the latest official Civil Services Examination notice and list your questions'],
      ['Summarise feedback from a fictional neighbourhood safety meeting', 'Write a short update that reports what was heard and leaves out personal details'],
      ['Ask a reader whether the update explains what residents can expect next', 'Read a public interview with a civil servant and note how they describe their work'],
      ['Revise your brief using feedback', 'Record which aspects of public service interest you and what to explore next'],
    ],
    source: {
      label: 'UPSC Civil Services Examination overview',
      href: 'https://www.upsc.gov.in/about-us/divisions/examination/',
    },
  },
} satisfies Record<BeyondTechTrackId, ExplorationTrack>;
