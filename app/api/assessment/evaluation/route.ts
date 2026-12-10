import { isAssessment } from '@/lib/career';
import { evaluateCareer } from '@/lib/career-evaluation';
import { assessmentFingerprint } from '@/lib/career-evaluation-report';
import { getOpenAISettings } from '@/lib/openai-structured';

export const runtime = 'nodejs';

function reply(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  if (request.headers.get('sec-fetch-site') === 'cross-site') {
    return reply({ status: 'forbidden' }, 403);
  }
  const authorization = request.headers.get('authorization');
  if (!authorization?.startsWith('Bearer ') || authorization.length > 8000) {
    return reply({ status: 'sign_in_required' }, 401);
  }
  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    return reply({ status: 'invalid_request' }, 415);
  }

  let fields: { uid?: unknown; fingerprint?: unknown } | null = null;
  try {
    const body = await request.text();
    if (body.length <= 512) fields = JSON.parse(body);
  } catch { /* Invalid JSON receives the same response as invalid inputs. */ }
  const { uid, fingerprint } = fields ?? {};
  if (typeof uid !== 'string' || !/^[a-zA-Z0-9_-]{1,128}$/.test(uid) ||
    typeof fingerprint !== 'string' || fingerprint.length > 150) {
    return reply({ status: 'invalid_request' }, 400);
  }

  const project = process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID;
  if (!project || !getOpenAISettings()) return reply({ status: 'not_configured' }, 503);

  // Firestore verifies the Firebase ID token and applies the workspace's owner-only rule.
  const url = new URL(`https://firestore.googleapis.com/v1/projects/${encodeURIComponent(project)}/databases/(default)/documents/lifenavigatorV2Users/${uid}`);
  url.searchParams.set('mask.fieldPaths', 'assessment');
  try {
    const response = await fetch(url, { headers: { Authorization: authorization }, cache: 'no-store', signal: AbortSignal.timeout(5000) });
    if (response.status === 401 || response.status === 403) return reply({ status: 'sign_in_required' }, 401);
    if (response.status === 404) return reply({ status: 'assessment_required' }, 409);
    if (!response.ok) return reply({ status: 'unavailable' }, 502);

    type AssessmentFields = {
      answers?: { arrayValue?: { values?: { stringValue?: string }[] } };
      pace?: { stringValue?: string; integerValue?: string };
    };
    const document = await response.json() as { fields?: { assessment?: { mapValue?: { fields?: AssessmentFields } } } };
    const stored = document.fields?.assessment?.mapValue?.fields;
    const assessment = {
      answers: stored?.answers?.arrayValue?.values?.map((item) => item.stringValue),
      pace: stored?.pace?.integerValue !== undefined ? Number(stored.pace.integerValue) : stored?.pace?.stringValue,
    };
    if (!isAssessment(assessment)) return reply({ status: 'assessment_required' }, 409);
    if (assessmentFingerprint(assessment) !== fingerprint) return reply({ status: 'assessment_changed' }, 409);

    const result = await evaluateCareer(assessment);
    const status = { ready: 200, busy: 429, unavailable: 502, not_configured: 503 }[result.status];
    return reply(result, status);
  } catch {
    return reply({ status: 'unavailable' }, 502);
  }
}
