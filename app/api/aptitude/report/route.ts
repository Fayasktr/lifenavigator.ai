import { scoreAptitude } from '@/lib/aptitude';
import { generateAptitudeCoaching } from '@/lib/aptitude-coaching';
import { findAptitudeTest } from '@/lib/aptitude-report';

export const runtime = 'nodejs';

function reply(data: unknown, status = 200) {
  return Response.json(data, { status, headers: { 'Cache-Control': 'no-store' } });
}

export async function POST(request: Request) {
  if (request.headers.get('sec-fetch-site') === 'cross-site') {
    return reply({ error: { code: 'invalid_origin', message: 'Submit your answers from the LifeNavigator test page.' } }, 403);
  }

  if (request.headers.get('content-type')?.split(';')[0].trim() !== 'application/json') {
    return reply({ error: { code: 'invalid_content_type', message: 'Send the completed answers as JSON.' } }, 415);
  }

  let payload: { testId?: unknown; answers?: unknown } | null;
  try {
    const body = await request.text();
    payload = body.length <= 512 ? JSON.parse(body) : null;
  } catch {
    payload = null;
  }

  const test = findAptitudeTest(payload?.testId);
  const result = test && Array.isArray(payload?.answers) ? scoreAptitude(test.id, payload.answers) : null;
  if (!result) return reply({ error: { code: 'invalid_attempt', message: 'Choose one answer for every question, then try again.' } }, 400);

  return reply({ report: { ...result, coaching: await generateAptitudeCoaching(result) } });
}
