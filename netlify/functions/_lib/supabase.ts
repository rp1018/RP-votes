import crypto from 'node:crypto';
import { createClient, type SupabaseClient } from '@supabase/supabase-js';

export type ProductChoice = 'studioflow' | 'freelance_video';

export function getEnv(name: string): string {
  const value = process.env[name]?.trim();
  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value;
}

export function getSupabaseAdmin(): SupabaseClient {
  const url = getEnv('SUPABASE_URL');
  const serviceKey = getEnv('SUPABASE_SERVICE_ROLE_KEY');
  return createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });
}

export function hashWithSecret(value: string, secretEnv = 'VOTE_HASH_SECRET'): string {
  const secret = process.env[secretEnv]?.trim() || 'rp-project-vote-dev-secret';
  return crypto.createHmac('sha256', secret).update(value).digest('hex');
}

export function validateVoterName(raw: unknown): { ok: true; name: string; normalized: string } | { ok: false; error: string } {
  if (typeof raw !== 'string') {
    return { ok: false, error: 'Please enter your name before voting.' };
  }
  const cleaned = raw.replace(/\s+/g, ' ').trim();
  if (cleaned.length === 0) {
    return { ok: false, error: 'Please enter your name before voting.' };
  }
  if (cleaned.length < 2) {
    return { ok: false, error: 'Name must be at least 2 characters long.' };
  }
  if (cleaned.length > 80) {
    return { ok: false, error: 'Name must be 80 characters or fewer.' };
  }
  if (/[\x00-\x1F\x7F]/.test(cleaned)) {
    return { ok: false, error: 'Name contains invalid characters.' };
  }
  return {
    ok: true,
    name: cleaned,
    normalized: cleaned.toLowerCase(),
  };
}

export function isValidChoice(choice: unknown): choice is ProductChoice {
  return choice === 'studioflow' || choice === 'freelance_video';
}

export function parseCookies(cookieHeader: string | null): Record<string, string> {
  if (!cookieHeader) return {};
  const cookies: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const val = decodeURIComponent(part.slice(idx + 1).trim());
    if (key) cookies[key] = val;
  }
  return cookies;
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get('x-nf-client-connection-ip')
    || request.headers.get('x-forwarded-for')
    || request.headers.get('client-ip')
    || 'unknown';
  return forwarded.split(',')[0].trim();
}

export function getAdminPasscode(): string {
  return process.env.ADMIN_PASSCODE?.trim() || 'Ri8428198693';
}

function getSessionSecret(): string {
  return process.env.ADMIN_SESSION_SECRET?.trim() || 'rp-admin-session-fallback-secret';
}

export function createAdminToken(): string {
  const issuedAt = Date.now().toString();
  const nonce = crypto.randomBytes(12).toString('hex');
  const payload = `${issuedAt}.${nonce}`;
  const sig = crypto.createHmac('sha256', getSessionSecret()).update(payload).digest('hex');
  return `${payload}.${sig}`;
}

export function verifyAdminToken(token: string | undefined | null): boolean {
  if (!token) return false;
  const parts = token.split('.');
  if (parts.length !== 3) return false;
  const [issuedAt, nonce, sig] = parts;
  if (!/^[0-9a-f]{64}$/i.test(sig)) return false;
  const ts = Number(issuedAt);
  if (!Number.isFinite(ts)) return false;
  // Valid for 12 hours
  if (Date.now() - ts > 12 * 60 * 60 * 1000) return false;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(`${issuedAt}.${nonce}`)
    .digest('hex');

  try {
    return crypto.timingSafeEqual(Buffer.from(sig, 'hex'), Buffer.from(expectedSig, 'hex'));
  } catch {
    return false;
  }
}

export function isAdminAuthorized(request: Request): boolean {
  const authHeader = request.headers.get('authorization');
  if (authHeader?.startsWith('Bearer ')) {
    const bearer = authHeader.slice(7).trim();
    if (verifyAdminToken(bearer)) return true;
  }
  const cookies = parseCookies(request.headers.get('cookie'));
  return verifyAdminToken(cookies['rp_admin_session']);
}

export function sanitizeCsvCell(value: string): string {
  let safe = value.replace(/\r?\n/g, ' ');
  if (/^[=+\-@\t\r]/.test(safe)) {
    safe = `'${safe}`;
  }
  return `"${safe.replace(/"/g, '""')}"`;
}

export function jsonResponse(data: unknown, status = 200, extraHeaders: Record<string, string> = {}): Response {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      ...extraHeaders,
    },
  });
}
