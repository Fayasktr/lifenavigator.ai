import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import { coreAptitudeTest, quickAptitudeTest } from '../lib/aptitude-report.ts';

// Next resolves extensionless TypeScript imports. Mirror that for the aptitude bank under Node.
const hook = registerHooks({
  resolve(specifier, context, nextResolve) {
    const sourceImports = ['./aptitude-report', './careers-beyond-tech'];
    return nextResolve(sourceImports.includes(specifier) ? `${specifier}.ts` : specifier, context);
  },
});
const { publicAptitudeQuestions, scoreAptitude } = await import('../lib/aptitude.ts');
const {
  assessmentArea, assessmentQuestion, assessmentQuestionCount,
  formatWeeklyPace, isAssessment, paces, parseWeeklyHours, resolveRoadmapTrack, summarizeInterests, trackIds, tracks,
} = await import('../lib/career.ts');
hook.deregister();

const answerKeys = {
  [quickAptitudeTest.id]: ['12', 'Draft → Review → Send', 'Three of the four testers found the link right away.'],
  [coreAptitudeTest.id]: [
    'It fell by 5 percentage points.',
    'Proofread → Test → Publish → Share',
    'Six of eight people interviewed reported difficulty finding the link.',
    '3 hours',
    'The report received a reviewer’s approval.',
    'Randomly show comparable visitors the old or new wording under the same promotion.',
    '75 minutes',
    'Check a spreadsheet · 2 hours · no approval · due Thursday',
    'Can you show where the current process slows you down and how we should measure improvement?',
  ],
};

const emptyCounts = { engineering: 0, design: 0, data: 0, product: 0, medicine: 0, law: 0, ips: 0 };

function assertAptitude(testId, selected, expectedCounts, missed) {
  const items = publicAptitudeQuestions(testId);
  assert.ok(items.every((item) => !Object.hasOwn(item, 'answer') && !Object.hasOwn(item, 'explanation')));
  const report = scoreAptitude(testId, selected);
  assert.equal(report.testId, testId);
  assert.equal(report.total, answerKeys[testId].length);
  assert.equal(report.correct, expectedCounts.numbers + expectedCounts.logic + expectedCounts.evidence);
  assert.deepEqual(report.skills, Object.entries(expectedCounts).map(([id, correct]) => ({
    id, correct, total: answerKeys[testId].length / 3,
  })));
  assert.deepEqual(report.review.map((item) => item.answer), answerKeys[testId]);
  assert.deepEqual(report.review.map((item) => item.selected), items.map((item, index) => item.options[selected[index]]));
  assert.deepEqual(report.review.flatMap((item, index) => item.correct ? [] : [index + 1]), missed);
  assert.ok(report.review.every((item) => item.explanation.length > 0));
}

test('engineering leads and both aptitude attempts are fully correct', () => {
  const answers = ['engineering', 'engineering', 'engineering', 'data', 'engineering', 'product', 'engineering', 'engineering'];
  for (const pace of paces) assert.ok(isAssessment({ answers, pace }));
  const interests = summarizeInterests(answers);
  assert.deepEqual(interests, {
    leading: ['engineering'], close: [], counts: { ...emptyCounts, engineering: 6, data: 1, product: 1 },
  });
  assert.equal(resolveRoadmapTrack(null, []), undefined);
  assert.equal(resolveRoadmapTrack(null, interests.leading), 'engineering');
  for (const track of trackIds) {
    const answers = Array(assessmentQuestionCount).fill(track);
    assert.deepEqual(summarizeInterests(answers).leading, [track]);
  }
  assertAptitude(quickAptitudeTest.id, [1, 2, 0], { numbers: 1, logic: 1, evidence: 1 }, []);
  assertAptitude(coreAptitudeTest.id, [1, 3, 0, 2, 1, 2, 0, 3, 1], { numbers: 3, logic: 3, evidence: 3 }, []);
});

test('data leads by one pick and the aptitude report isolates the missed topic', () => {
  const answers = ['data', 'design', 'data', 'design', 'product', 'data', 'design', 'data'];
  const interests = summarizeInterests(answers);
  assert.deepEqual(interests, {
    leading: ['data'], close: ['design'], counts: { ...emptyCounts, design: 3, data: 4, product: 1 },
  });
  assert.equal(resolveRoadmapTrack('invalid', interests.leading, { 'engineering-0-0': true }), 'data');
  assert.equal(resolveRoadmapTrack('design', interests.leading), 'design');
  assertAptitude(quickAptitudeTest.id, [1, 2, 2], { numbers: 1, logic: 1, evidence: 0 }, [3]);
  assertAptitude(coreAptitudeTest.id, [1, 3, 1, 2, 1, 0, 0, 3, 0], { numbers: 3, logic: 3, evidence: 0 }, [3, 6, 9]);
});

test('design and product tie even when both aptitude attempts score zero', () => {
  const answers = ['design', 'product', 'design', 'product', 'design', 'product', 'design', 'product'];
  const interests = summarizeInterests(answers);
  assert.deepEqual(interests, {
    leading: ['design', 'product'], close: [], counts: { ...emptyCounts, design: 4, product: 4 },
  });
  const previousProgress = { 'engineering-0-0': true };
  assert.equal(resolveRoadmapTrack(null, [], previousProgress), 'engineering');
  assert.equal(resolveRoadmapTrack(null, interests.leading, previousProgress), undefined);
  assert.equal(resolveRoadmapTrack('product', interests.leading, previousProgress), 'product');
  assertAptitude(quickAptitudeTest.id, [0, 0, 1], { numbers: 0, logic: 0, evidence: 0 }, [1, 2, 3]);
  assertAptitude(coreAptitudeTest.id, [0, 0, 1, 0, 0, 0, 1, 0, 0], { numbers: 0, logic: 0, evidence: 0 }, [1, 2, 3, 4, 5, 6, 7, 8, 9]);
  assert.equal(scoreAptitude(quickAptitudeTest.id, [1, 2]), null);
  assert.equal(scoreAptitude(quickAptitudeTest.id, [1, 2, 4]), null);
});

const beyondTechProfiles = [
  { name: 'doctor', expected: 'medicine', picks: ['medicine', 'medicine', 'medicine', 'medicine', 'law', 'medicine', 'ips', 'medicine'], count: 6 },
  { name: 'lawyer', expected: 'law', picks: ['law', 'law', 'law', 'law', 'law', 'law', 'ips', 'law'], count: 7 },
  { name: 'IPS officer', expected: 'ips', picks: ['ips', 'ips', 'ips', 'ips', 'law', 'law', 'ips', 'medicine'], count: 5 },
];

for (const { name, expected, picks, count } of beyondTechProfiles) {
  test(`a prospective ${name} gets a result and roadmap for their chosen activities`, () => {
    assert.equal(assessmentArea(picks), 'public');
    assert.ok(isAssessment({ answers: picks, pace: '4–6 hours' }));
    for (const [index, pick] of picks.entries()) {
      const { choices } = assessmentQuestion('public', index);
      assert.deepEqual(choices.map(({ value }) => value).sort(), ['ips', 'law', 'medicine']);
      assert.ok(choices.find(({ value }) => value === pick)?.label);
    }
    const { leading, counts } = summarizeInterests(picks);
    assert.deepEqual(leading, [expected]);
    assert.equal(counts[expected], count);
    assert.equal(resolveRoadmapTrack(null, leading, { 'engineering-0-0': true }), expected);
    assert.equal(tracks[expected].tasks.flat().length, 8);
    assert.match(tracks[expected].source.href, /^https:\/\//);
  });
}

test('different questionnaires stay separate and tied paths stay selectable', () => {
  const tied = ['law', 'ips', 'law', 'ips', 'law', 'ips', 'law', 'ips'];
  assert.ok(isAssessment({ answers: tied, pace: '2–3 hours' }));
  assert.ok(!isAssessment({ answers: ['engineering', ...tied.slice(1)], pace: '2–3 hours' }));
  assert.ok(!isAssessment({ answers: [...tied.slice(1), 'design'], pace: '2–3 hours' }));
  const { leading } = summarizeInterests(tied);
  assert.deepEqual(leading, ['law', 'ips']);
  assert.equal(resolveRoadmapTrack(null, leading, { 'medicine-0-0': true }), undefined);
  assert.equal(resolveRoadmapTrack('ips', leading), 'ips');
});

test('typed study hours are validated and legacy study ranges are still readable', () => {
  const answers = Array(8).fill('engineering');
  for (const hours of [1, 5, 8]) {
    assert.equal(parseWeeklyHours(String(hours)), hours);
    assert.ok(isAssessment({ answers, pace: hours }));
  }
  for (const input of ['', ' ', '0', '9', '-1', '2.5', '1e0', 'eight']) {
    assert.equal(parseWeeklyHours(input), undefined);
  }
  for (const pace of [0, 9, 1.5, '5', null]) assert.equal(isAssessment({ answers, pace }), false);
  assert.equal(formatWeeklyPace(1), '1 hour');
  assert.equal(formatWeeklyPace(5), '5 hours');
  assert.equal(formatWeeklyPace('7+ hours'), '7+ hours');
  assert.ok(isAssessment({ answers, pace: '7+ hours' }));
});
