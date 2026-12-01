import crypto from 'node:crypto';
import {
  createAdminToken,
  getAdminPasscode,
  getClientIp,
  getSupabaseAdmin,
  hashWithSecret,
  isValidChoice,
  jsonResponse,
  parseCookies,
  validateVoterName,
} from './_lib/supabase';

function constantTimeMatch(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export default async function handler(request: Request): Promise<Response> {
  if (request.method !== 'POST') {
    return jsonResponse({ error: 'Method not allowed' }, 405);
  }

  let body: { voterName?: unknown; choice?: unknown; clientToken?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return jsonResponse({ error: 'Invalid JSON payload.' }, 400);
  }

  // Direct name-passcode shortcut to open Admin Dashboard without casting a vote
  if (typeof body.voterName === 'string' && constantTimeMatch(body.voterName.trim(), getAdminPasscode())) {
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

    return jsonResponse(
      { adminAccess: true, adminToken: token },
      200,
      { 'Set-Cookie': cookie }
    );
  }

  const nameCheck = validateVoterName(body.voterName);
  if (!nameCheck.ok) {
    return jsonResponse({ error: nameCheck.error }, 400);
  }

  if (!isValidChoice(body.choice)) {
    return jsonResponse({ error: 'Please select one of the two product ideas.' }, 400);
  }

  try {
    const supabase = getSupabaseAdmin();

    // 1. Check if voting is currently open
    const { data: settings, error: settingsErr } = await supabase
      .from('voting_settings')
      .select('is_open')
      .eq('id', 1)
      .single();

    if (settingsErr) {
      return jsonResponse({ error: 'Unable to verify voting status.' }, 500);
    }

    if (!settings?.is_open) {
      return jsonResponse({ error: 'Voting is currently closed by the administrator.' }, 403);
    }

    // 2. Determine voter token (prefer existing HttpOnly cookie, else clientToken, else new)
    const cookies = parseCookies(request.headers.get('cookie'));
    const cookieToken = cookies['rp_vote_token'];
    const rawClientToken = typeof body.clientToken === 'string' && body.clientToken.length >= 16
      ? body.clientToken
      : '';
    const effectiveToken = cookieToken || rawClientToken || crypto.randomUUID();
    const voterTokenHash = hashWithSecret(effectiveToken);

    const clientIp = getClientIp(request);
    const ipHash = hashWithSecret(clientIp);

    // 3. Check for duplicate vote by token or same (normalized_name + ip_hash)
    const { data: existingByToken } = await supabase
      .from('votes')
      .select('id, choice')
      .eq('voter_token_hash', voterTokenHash)
      .maybeSingle();

    if (existingByToken) {
      return jsonResponse(
        { error: 'You have already submitted a vote from this browser.', alreadyVoted: true },
        409
      );
    }

    const { data: existingByNameIp } = await supabase
      .from('votes')
      .select('id')
      .eq('normalized_name', nameCheck.normalized)
      .eq('ip_hash', ipHash)
      .maybeSingle();

    if (existingByNameIp) {
      return jsonResponse(
        { error: 'A vote with this name has already been recorded from your connection.', alreadyVoted: true },
        409
      );
    }

    // 4. Insert vote
    const { data: inserted, error: insertError } = await supabase
      .from('votes')
      .insert({
        voter_name: nameCheck.name,
        normalized_name: nameCheck.normalized,
        choice: body.choice,
        voter_token_hash: voterTokenHash,
        ip_hash: ipHash,
      })
      .select('id, choice, created_at')
      .single();

    if (insertError) {
      if (insertError.code === '23505') {
        return jsonResponse(
          { error: 'You have already submitted a vote.', alreadyVoted: true },
          409
        );
      }
      return jsonResponse({ error: 'Failed to record your vote. Please try again.' }, 500);
    }

    const isSecure = request.url.startsWith('https://');
    const voteCookie = [
      `rp_vote_token=${encodeURIComponent(effectiveToken)}`,
      'Path=/',
      'HttpOnly',
      'SameSite=Lax',
      'Max-Age=2592000',
      isSecure ? 'Secure' : '',
    ]
      .filter(Boolean)
      .join('; ');

    return jsonResponse(
      {
        success: true,
        vote: {
          id: inserted.id,
          voterName: nameCheck.name,
          choice: inserted.choice,
          createdAt: inserted.created_at,
        },
      },
      201,
      { 'Set-Cookie': voteCookie }
    );
  } catch (err) {
    const message = err instanceof Error ? err.message : 'Server configuration error';
    return jsonResponse({ error: message }, 500);
  }
}
