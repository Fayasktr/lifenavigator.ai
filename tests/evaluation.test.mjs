import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { test } from 'node:test';

const hook = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier === 'server-only') return { shortCircuit: true, url: 'data:text/javascript,export%20%7B%7D' };
    if (specifier.startsWith('@/')) return nextResolve(new URL(`../${specifier.slice(2)}.ts`, import.meta.url).href, context);
    if (specifier.startsWith('./') && !specifier.endsWith('.ts')) return nextResolve(`${specifier}.ts`, context);
    return nextResolve(specifier, context);
  },
});
const { POST: careerPost } = await import('../app/api/assessment/evaluation/route.ts');
const { POST: aptitudePost } = await import('../app/api/aptitude/report/route.ts');
const { assessmentFingerprint, isCareerEvaluation } = await import('../lib/career-evaluation-report.ts');
hook.deregister();

const medicine = { answers: ['medicine', 'medicine', 'medicine', 'medicine', 'law', 'medicine', 'ips', 'medicine'], pace: '4–6 hours' };
const medicineOutput = {
  summary: 'Your choices leaned toward listening to patients and explaining the steps of a visit.',
  evidence: [
    { question: 1, takeaway: 'You chose to ask follow-up questions in a sample patient conversation.' },
    { question: 8, takeaway: 'You picked the activity that explains a clinic visit in plain language.' },
  ],
  activities: [{ path: 'medicine', task: 'Write a plain-language welcome guide for a fictional clinic and ask a friend what they would still want to know.' }],
  reflectionQuestion: 'Did you enjoy asking questions or explaining the process more?',
};

const tied = { answers: ['law', 'ips', 'law', 'ips', 'law', 'ips', 'law', 'ips'], pace: '2–3 hours' };
const tiedOutput = {
  summary: 'You picked activities in legal reasoning and public safety equally often.',
  evidence: [
    { question: 1, takeaway: 'You chose to compare the arguments in a fictional dispute.' },
    { question: 2, takeaway: 'You chose to coordinate updates about a neighbourhood event.' },
  ],
  activities: [
    { path: 'law', task: 'Outline the strongest argument on each side of a fictional dispute.' },
    { path: 'ips', task: 'Write a short update for residents about a fictional meeting.' },
  ],
  reflectionQuestion: 'Which activity would you want to spend more time on?',
};

function careerRequest(assessment, authorization = 'Bearer fixture-token', uid = 'fixture-user') {
  return new Request('https://lifenavigator.example/api/assessment/evaluation', {
    method: 'POST',
    headers: { Authorization: authorization, 'Content-Type': 'application/json' },
    body: JSON.stringify({ uid, fingerprint: assessmentFingerprint(assessment) }),
  });
}

function savedDocument(assessment) {
  return Response.json({ fields: { assessment: { mapValue: { fields: {
    answers: { arrayValue: { values: assessment.answers.map((stringValue) => ({ stringValue })) } },
    pace: { stringValue: assessment.pace },
  } } } } });
}

function openAIResponse(content) {
  return Response.json({ status: 'completed', model: 'gpt-6-luna-test', output: [
    { type: 'message', content: [{ type: 'output_text', text: JSON.stringify(content) }] },
  ] });
}

function setTestEnvironment(t, key) {
  const previous = { key: process.env.OPENAI_API_KEY, project: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID };
  if (key) process.env.OPENAI_API_KEY = key;
  else delete process.env.OPENAI_API_KEY;
  process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = 'fixture-project';
  t.after(() => {
    if (previous.key === undefined) delete process.env.OPENAI_API_KEY;
    else process.env.OPENAI_API_KEY = previous.key;
    if (previous.project === undefined) delete process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
    else process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID = previous.project;
  });
}

test('a career evaluation uses the saved picks and returns model-labeled evidence', async (t) => {
  setTestEnvironment(t, 'fixture-key');
  const requests = t.mock.method(globalThis, 'fetch', async (url, init) => {
    const target = new URL(url);
    if (target.hostname === 'firestore.googleapis.com') {
      assert.match(target.pathname, /lifenavigatorV2Users\/fixture-user$/);
      assert.equal(target.searchParams.get('mask.fieldPaths'), 'assessment');
      assert.equal(init.headers.Authorization, 'Bearer fixture-token');
      return savedDocument(medicine);
    }
    assert.equal(target.href, 'https://api.openai.com/v1/responses');
    const outbound = JSON.parse(init.body);
    const input = JSON.parse(outbound.input);
    assert.equal(outbound.store, false);
    assert.equal(outbound.text.format.strict, true);
    assert.deepEqual(input.leading, ['medicine']);
    assert.equal(input.selected.length, 8);
    assert.match(input.selected[0].activity, /patient conversation/);
    assert.match(input.selected[7].activity, /clinic visit/);
    assert.ok(!outbound.input.includes('fixture-user') && !outbound.input.includes('fixture-token'));
    return openAIResponse(medicineOutput);
  });

  const response = await careerPost(careerRequest(medicine));
  assert.equal(response.status, 200);
  assert.deepEqual(await response.json(), {
    status: 'ready', report: { evaluation: medicineOutput, model: 'gpt-6-luna-test' },
  });
  assert.equal((await careerPost(careerRequest(medicine))).status, 200);
  assert.equal(requests.mock.calls.filter(({ arguments: [url] }) => String(url).startsWith('https://api.openai.com/')).length, 1);
});

test('tied-path evaluation must use selected evidence and cover both leading paths', () => {
  assert.ok(isCareerEvaluation(tiedOutput, tied));
  assert.ok(!isCareerEvaluation({ ...tiedOutput, evidence: [{ ...tiedOutput.evidence[0], question: 9 }, tiedOutput.evidence[1]] }, tied));
  assert.ok(!isCareerEvaluation({ ...tiedOutput, evidence: [tiedOutput.evidence[0], { ...tiedOutput.evidence[1], question: 3 }] }, tied));
  assert.ok(!isCareerEvaluation({ ...tiedOutput, activities: [tiedOutput.activities[0], { ...tiedOutput.activities[1], path: 'medicine' }] }, tied));
});

test('missing keys, changed results, and other accounts cannot produce an evaluation', async (t) => {
  setTestEnvironment(t);
  const requests = t.mock.method(globalThis, 'fetch', async (url) => String(url).endsWith('other-user?mask.fieldPaths=assessment')
    ? new Response(null, { status: 403 })
    : savedDocument(tied));
  const disabled = await careerPost(careerRequest(tied));
  assert.equal(disabled.status, 503);
  assert.deepEqual(await disabled.json(), { status: 'not_configured' });
  assert.equal(requests.mock.callCount(), 0);

  process.env.OPENAI_API_KEY = 'fixture-key';
  assert.equal((await careerPost(careerRequest(tied, ''))).status, 401);
  assert.equal((await careerPost(careerRequest(tied, 'Bearer fixture-token', 'other-user'))).status, 401);
  const changed = await careerPost(careerRequest(medicine));
  assert.deepEqual(await changed.json(), { status: 'assessment_changed' });
  assert.ok(requests.mock.calls.every(({ arguments: [url] }) => String(url).startsWith('https://firestore.googleapis.com/')));
});

test('aptitude coaching sees the actual missed answer and cannot change the score', async (t) => {
  setTestEnvironment(t, 'fixture-key');
  const mockCoaching = {
    summary: 'You applied sequence and reading rules on this try; revisit subtraction.',
    nextSteps: { numbers: 'Take 18 away from 30 by subtracting 20 and adding 2.', logic: 'Write three steps for a different routine.', evidence: 'Summarise what happened to a small group.' },
  };
  t.mock.method(globalThis, 'fetch', async (url, init) => {
    assert.equal(url, 'https://api.openai.com/v1/responses');
    const input = JSON.parse(JSON.parse(init.body).input);
    assert.equal(input.questions[0].selected, '10');
    assert.equal(input.questions[0].answer, '12');
    assert.equal(input.questions[0].correct, false);
    return openAIResponse(mockCoaching);
  });
  const response = await aptitudePost(new Request('https://lifenavigator.example/api/aptitude/report', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ testId: 'quick-reasoning-v1', answers: [0, 2, 0] }),
  }));
  const { report } = await response.json();
  assert.equal(report.correct, 2);
  assert.equal(report.total, 3);
  assert.deepEqual(report.coaching, { status: 'ready', model: 'gpt-6-luna-test', content: mockCoaching });
});
