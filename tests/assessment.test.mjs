import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';
import { isAssessment, paces, questions, resolveRoadmapTrack, summarizeInterests, trackIds } from '../lib/career.ts';
import { coreAptitudeTest, quickAptitudeTest } from '../lib/aptitude-report.ts';

// Next resolves extensionless TypeScript imports. Mirror that for the aptitude bank under Node.
const hook = registerHooks({
  resolve(specifier, context, nextResolve) {
    return nextResolve(specifier === './aptitude-report' ? './aptitude-report.ts' : specifier, context);
  },
});
const { publicAptitudeQuestions, scoreAptitude } = await import('../lib/aptitude.ts');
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
    leading: ['engineering'], close: [], counts: { engineering: 6, design: 0, data: 1, product: 1 },
  });
  assert.equal(resolveRoadmapTrack(null, []), undefined);
  assert.equal(resolveRoadmapTrack(null, interests.leading), 'engineering');
  for (const track of trackIds) {
    assert.deepEqual(summarizeInterests(questions.map(() => track)).leading, [track]);
  }
  assertAptitude(quickAptitudeTest.id, [1, 2, 0], { numbers: 1, logic: 1, evidence: 1 }, []);
  assertAptitude(coreAptitudeTest.id, [1, 3, 0, 2, 1, 2, 0, 3, 1], { numbers: 3, logic: 3, evidence: 3 }, []);
});

test('data leads by one pick and the aptitude report isolates the missed topic', () => {
  const answers = ['data', 'design', 'data', 'design', 'product', 'data', 'design', 'data'];
  const interests = summarizeInterests(answers);
  assert.deepEqual(interests, {
    leading: ['data'], close: ['design'], counts: { engineering: 0, design: 3, data: 4, product: 1 },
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
    leading: ['design', 'product'], close: [], counts: { engineering: 0, design: 4, data: 0, product: 4 },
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
