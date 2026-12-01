import crypto from 'node:crypto';
import {
  createAdminToken,
  getAdminPasscode,
  isAdminAuthorized,
  jsonResponse,
} from './_lib/supabase';

function constantTimeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method === 'GET') {
    return jsonResponse({ authorized: isAdminAuthorized(request) });
  }

  if (request.method === 'DELETE') {
    const isSecure = request.url.startsWith('https://');
    const clearCookie = [
      'rp_admin_session=',
      'Path=/',
      'HttpOnly',
      'SameSite=Lax',
      'Max-Age=0',
      isSecure ? 'Secure' : '',
    ]
      .filter(Boolean)
      .join('; ');
    return jsonResponse({ authorized: false }, 200, { 'Set-Cookie': clearCookie });
  }

  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  let body: { name?: unknown };
  try {
    body = (await request.json()) as { name?: unknown };
  } catch {
    return jsonResponse({ error: 'Invalid request body.' }, 400);
  }

  const entered = typeof body.name === 'string' ? body.name.trim() : '';
  if (!entered || !constantTimeMatch(entered, getAdminPasscode())) {
    return jsonResponse({ error: 'Invalid admin access name.' }, 401);
  }

  const token = createAdminToken();
  const isSecure = request.url.startsWith('https://');
  const cookie = [
    `rp_admin_session=${encodeURIComponent(token)}`,
    'Path=/',
    'HttpOnly',
    'SameSite=Lax',
    'Max-Age=43200',
    isSecure ? 'Secure' : '',
  ]
    .filter(Boolean)
    .join('; ');

  return jsonResponse({ authorized: true, token }, 200, { 'Set-Cookie': cookie });
}
