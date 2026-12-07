import { aptitudeDomains, coreAptitudeTest, quickAptitudeTest, type AptitudeDomain, type AptitudeQuestion, type AptitudeReport, type AptitudeReview, type AptitudeTestId } from './aptitude-report';

type Question = AptitudeQuestion & {
  answer: 0 | 1 | 2 | 3;
  explanation: string;
};

const quickQuestions: readonly Question[] = [
  {
    domain: 'numbers',
    scenario: 'A workshop has 30 seats. People have booked 18 of them.',
    question: 'How many seats are still open?',
    options: ['10', '12', '18', '48'],
    answer: 1,
    explanation: 'Subtract the 18 booked seats from the 30 seats in total. That leaves 12 open seats.',
  },
  {
    domain: 'logic',
    scenario: 'You must write a draft before reviewing it. You can send it after the review.',
    question: 'Which order follows both rules?',
    options: ['Review → Draft → Send', 'Draft → Send → Review', 'Draft → Review → Send', 'Send → Draft → Review'],
    answer: 2,
    explanation: 'The draft comes first. Review it second, then send it.',
  },
  {
    domain: 'evidence',
    scenario: 'Four people tried a new page. Three found the help link right away.',
    question: 'What can you say from this observation?',
    options: ['Three of the four testers found the link right away.', 'Everyone will find the help link right away.', 'The help link is easier to find than on the old page.', 'Moving the link would make it harder to find.'],
    answer: 0,
    explanation: 'You know what happened with these four people. A wider group or a comparison with the old page would require more evidence.',
  },
];

const coreQuestions: readonly Question[] = [
  {
    domain: 'numbers',
    scenario: 'Last week, 40 out of 200 people who visited a page signed up. This week, 60 out of 400 signed up.',
    question: 'How did the sign-up rate change?',
    options: ['It rose by 5 percentage points.', 'It fell by 5 percentage points.', 'It rose by 10 percentage points.', 'It stayed the same.'],
    answer: 1,
    explanation: 'The rates were 40 ÷ 200 = 20% and 60 ÷ 400 = 15%. The count rose, but the rate fell by 5 percentage points.',
  },
  {
    domain: 'logic',
    scenario: 'A team must test a page before publishing it and proofread the text before testing. The preview link can only be shared after publishing.',
    question: 'Which order follows every rule?',
    options: ['Test → Proofread → Publish → Share', 'Proofread → Publish → Test → Share', 'Proofread → Test → Share → Publish', 'Proofread → Test → Publish → Share'],
    answer: 3,
    explanation: 'Proofreading must come before testing, testing before publishing, and publishing before sharing. Every dependency is satisfied only in the fourth sequence.',
  },
  {
    domain: 'evidence',
    scenario: 'In eight interviews, six first-time users said they couldn’t find the help link. The team hasn’t measured how often this happens across the site.',
    question: 'Which summary is supported?',
    options: ['Six of eight people interviewed reported difficulty finding the link.', 'Three in four first-time users on the site can’t find the link.', 'Most visitors leave because the link is difficult to find.', 'Moving the link will reduce support requests.'],
    answer: 0,
    explanation: 'The interviews describe what happened in that group. They give the team a reason to investigate without establishing a site-wide rate or a cause.',
  },
  {
    domain: 'numbers',
    scenario: 'Two volunteers can each review 12 records per hour. They’ll review separate records at the same rate.',
    question: 'How long will it take them to review 72 records together?',
    options: ['2 hours', '6 hours', '3 hours', '4 hours'],
    answer: 2,
    explanation: 'Their combined rate is 12 + 12 = 24 records per hour. Dividing 72 records by 24 records per hour gives 3 hours.',
  },
  {
    domain: 'logic',
    scenario: 'A report is sent only if a reviewer approves it. Some approved reports are held for a later release.',
    question: 'What must be true if you learn that a report was sent?',
    options: ['Every approved report was sent.', 'The report received a reviewer’s approval.', 'The report was sent immediately after review.', 'The report was held for a later release.'],
    answer: 1,
    explanation: 'Approval is necessary for sending. A sent report must have been approved, while an approved report might still be held.',
  },
  {
    domain: 'evidence',
    scenario: 'A team rewrote its welcome page on the same day it launched a promotion. More people signed up the following week.',
    question: 'What would give the team the strongest evidence about the wording alone?',
    options: ['Ask the copywriter which version they prefer.', 'Compare the total sign-ups this week with last week again.', 'Randomly show comparable visitors the old or new wording under the same promotion.', 'Show every visitor the new wording and count sign-ups for one more week.'],
    answer: 2,
    explanation: 'Holding the promotion steady and randomly assigning page versions isolates the wording better than comparing weeks in which several things changed.',
  },
  {
    domain: 'numbers',
    scenario: 'A team has a budget of 5 hours for interviews. It plans four 45-minute interviews, with a 15-minute break between each interview.',
    question: 'How much budgeted time remains?',
    options: ['75 minutes', '60 minutes', '45 minutes', '120 minutes'],
    answer: 0,
    explanation: 'Four interviews take 180 minutes. Three breaks take 45 minutes. Of the 300-minute budget, 300 − 225 = 75 minutes remain.',
  },
  {
    domain: 'logic',
    scenario: 'You can schedule one task today. It must take 2 hours or less, needs no approval, and must be due by Thursday.',
    question: 'Which task meets all three constraints?',
    options: ['Review a report · 1 hour · needs approval · due Wednesday', 'Update a guide · 2 hours · no approval · due Friday', 'Fix a form · 3 hours · no approval · due Thursday', 'Check a spreadsheet · 2 hours · no approval · due Thursday'],
    answer: 3,
    explanation: 'The spreadsheet check is within the time limit, requires no approval, and is due by Thursday. Each other option breaks one constraint.',
  },
  {
    domain: 'evidence',
    scenario: 'A stakeholder requests a “faster” support tool. The team could reduce page loading time or shorten the steps needed to answer a request.',
    question: 'Which follow-up best clarifies what success means?',
    options: ['Can we finish the update this month?', 'Can you show where the current process slows you down and how we should measure improvement?', 'Which of the two changes looks easier to build?', 'Can we agree to remove two buttons?'],
    answer: 1,
    explanation: 'Asking where the delay occurs and how to measure improvement clarifies the problem and the success criterion before selecting a solution.',
  },
];

const banks = { [quickAptitudeTest.id]: quickQuestions, [coreAptitudeTest.id]: coreQuestions } satisfies Record<AptitudeTestId, readonly Question[]>;

export function aptitudeQuestionCount(testId: AptitudeTestId) {
  return banks[testId].length;
}

export function publicAptitudeQuestions(testId: AptitudeTestId): AptitudeQuestion[] {
  return banks[testId].map(({ domain, scenario, question, options }) => ({ domain, scenario, question, options }));
}

export function scoreAptitude(testId: AptitudeTestId, selections: readonly unknown[]): Omit<AptitudeReport, 'coaching'> | null {
  const questions = banks[testId];
  if (selections.length !== questions.length) return null;

  const results = {
    numbers: { correct: 0, total: 0 },
    logic: { correct: 0, total: 0 },
    evidence: { correct: 0, total: 0 },
  };
  const review: AptitudeReview[] = [];

  for (const [index, item] of questions.entries()) {
    const choice = selections[index];
    if (typeof choice !== 'number' || !Number.isInteger(choice) || choice < 0 || choice >= item.options.length) return null;
    const score = results[item.domain];
    score.total++;
    const correct = choice === item.answer;
    if (correct) score.correct++;
    review.push({
      domain: item.domain, question: item.question, scenario: item.scenario, selected: item.options[choice],
      answer: item.options[item.answer], explanation: item.explanation, correct,
    });
  }

  return {
    version: 1,
    testId,
    correct: review.filter((item) => item.correct).length,
    total: questions.length,
    skills: (Object.keys(aptitudeDomains) as AptitudeDomain[]).map((id) => ({
      id,
      ...results[id],
    })),
    review,
  };
}
