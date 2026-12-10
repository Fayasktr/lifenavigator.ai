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
  recommendations: [
    {
      path: 'medicine', rationale: 'You chose to ask follow-up questions and explain a clinic visit in plain language.',
      evidence: [1, 8], branches: ['Patient communication', 'Community health'],
      activity: 'Write a plain-language welcome guide for a fictional clinic and ask a friend what they would still want to know.',
    },
    {
      path: 'law', rationale: 'You were also interested in explaining confidentiality during a dispute.',
      evidence: [5], branches: ['Case preparation', 'Dispute resolution'],
      activity: 'Write down two questions you would ask about the facts in a fictional dispute.',
    },
    {
      path: 'ips', rationale: 'You chose to review how a simulated community meeting documented residents’ concerns.',
      evidence: [7], branches: ['Community engagement', 'Public safety coordination'],
      activity: 'Turn a fictional meeting transcript into a short update for residents.',
    },
  ],
  reflectionQuestion: 'Did you enjoy asking questions or explaining the process more?',
};

const tied = { answers: ['law', 'ips', 'law', 'ips', 'law', 'ips', 'law', 'ips'], pace: '2–3 hours' };
const tiedOutput = {
  summary: 'You picked legal reasoning and public safety equally often. A fictional community update gives you a quick way to try the latter first.',
  recommendations: [
    {
      path: 'ips', rationale: 'You chose to coordinate updates about a neighbourhood event.',
      evidence: [2], branches: ['Community engagement', 'Public safety coordination'],
      activity: 'Write a short update for residents about a fictional meeting.',
    },
    {
      path: 'law', rationale: 'You chose to compare the arguments in a fictional dispute.',
      evidence: [1], branches: ['Legal research', 'Case preparation'],
      activity: 'Outline the strongest argument on each side of a fictional dispute.',
    },
    {
      path: 'medicine', rationale: 'Patient communication offers a different type of work to try for comparison.',
      evidence: [], branches: ['Patient communication', 'Clinical teamwork'],
      activity: 'Draft a greeting for a fictional clinic visitor and list two questions you could ask to learn what help they need.',
    },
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
    pace: typeof assessment.pace === 'number' ? { integerValue: String(assessment.pace) } : { stringValue: assessment.pace },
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

test('a career map uses the saved picks and returns three model-ranked paths and branches', async (t) => {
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
    assert.equal(outbound.text.format.name, 'career_path_map');
    assert.equal(outbound.reasoning.effort, 'low');
    assert.deepEqual(input.leading, ['medicine']);
    assert.equal(input.recommendationCount, 3);
    assert.deepEqual(input.candidates.map(({ path, picks }) => [path, picks]), [['medicine', 6], ['law', 1], ['ips', 1]]);
    assert.ok(input.candidates.every(({ branches }) => branches.length >= 2));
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

test('a tied result permits either leader first and requires evidence for the corresponding path', () => {
  const [ips, law, medicine] = tiedOutput.recommendations;
  assert.ok(isCareerEvaluation(tiedOutput, tied));
  assert.ok(isCareerEvaluation({ ...tiedOutput, recommendations: [law, ips, medicine] }, tied));
  assert.ok(!isCareerEvaluation({ ...tiedOutput, recommendations: [ips, law] }, tied));
  assert.ok(!isCareerEvaluation({ ...tiedOutput, recommendations: [medicine, law, ips] }, tied));
  assert.ok(!isCareerEvaluation({ ...tiedOutput, recommendations: [ips, ips, medicine] }, tied));
  assert.ok(!isCareerEvaluation({ ...tiedOutput, recommendations: [{ ...ips, evidence: [9] }, law, medicine] }, tied));
  assert.ok(!isCareerEvaluation({ ...tiedOutput, recommendations: [ips, { ...law, evidence: [2] }, medicine] }, tied));
  assert.ok(!isCareerEvaluation({ ...tiedOutput, recommendations: [ips, law, { ...medicine, evidence: [1] }] }, tied));
  assert.ok(!isCareerEvaluation({ ...tiedOutput, recommendations: [ips, law, { ...medicine, branches: ['Clinical teamwork', 'Legal research'] }] }, tied));
});

test('technology maps include all four paths and mark zero-pick paths with empty evidence', () => {
  const technology = { answers: ['engineering', 'engineering', 'engineering', 'engineering', 'design', 'design', 'design', 'data'], pace: '7+ hours' };
  const output = {
    summary: 'Building features led your choices, with usability a close alternative.',
    recommendations: [
      { path: 'engineering', rationale: 'You picked the working reminder.', evidence: [3], branches: ['Web interfaces', 'Backend systems'], activity: 'Sketch the inputs for a reminder, then build a page that shows one saved reminder.' },
      { path: 'design', rationale: 'You chose to test how people find answers.', evidence: [7], branches: ['User research', 'Interaction design'], activity: 'Ask a classmate to find a specific item on a paper sketch.' },
      { path: 'data', rationale: 'You chose to answer a question from reading records.', evidence: [8], branches: ['Data cleaning', 'Reporting and dashboards'], activity: 'Make a chart showing which days have the most records in a toy dataset.' },
      { path: 'product', rationale: 'Consider comparing this role to see whether prioritizing work appeals to you.', evidence: [], branches: ['Customer discovery', 'Prioritization'], activity: 'Put three fictional feature requests in order and explain your tradeoffs.' },
    ],
    reflectionQuestion: 'Would you rather make the feature work or learn where someone gets stuck?',
  };
  assert.ok(isCareerEvaluation(output, technology));
  assert.ok(!isCareerEvaluation({ ...output, recommendations: output.recommendations.slice(0, 3) }, technology));
  assert.ok(!isCareerEvaluation({ ...output, recommendations: [...output.recommendations.slice(0, 3), tiedOutput.recommendations[0]] }, technology));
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

test('career map uses exact study hours saved in Firestore', async (t) => {
  setTestEnvironment(t, 'fixture-key');
  const numeric = { ...medicine, pace: 5 };
  const requests = t.mock.method(globalThis, 'fetch', async (url, init) => {
    if (new URL(url).hostname === 'firestore.googleapis.com') return savedDocument(numeric);
    const payload = JSON.parse(JSON.parse(init.body).input);
    assert.equal(payload.weeklyAvailability, '5 hours');
    return openAIResponse(medicineOutput);
  });
  assert.equal((await careerPost(careerRequest(numeric))).status, 200);
  assert.equal(requests.mock.callCount(), 2);
});
