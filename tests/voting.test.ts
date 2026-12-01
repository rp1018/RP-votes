import { describe, expect, it, vi, beforeEach } from 'vitest';
import {
  createAdminToken,
  isValidChoice,
  sanitizeCsvCell,
  validateVoterName,
  verifyAdminToken,
} from '../netlify/functions/_lib/supabase';
import adminVerifyHandler from '../netlify/functions/admin-verify';
import adminVotesHandler from '../netlify/functions/admin-votes';
import adminExportHandler from '../netlify/functions/admin-export';

describe('Input Validation', () => {
  it('rejects empty or whitespace-only names', () => {
    expect(validateVoterName('').ok).toBe(false);
    expect(validateVoterName('   ').ok).toBe(false);
    expect(validateVoterName(null).ok).toBe(false);
    expect(validateVoterName(undefined).ok).toBe(false);
  });

  it('rejects single-character or overly long names', () => {
    expect(validateVoterName('A').ok).toBe(false);
    expect(validateVoterName('A'.repeat(81)).ok).toBe(false);
  });

  it('accepts and normalizes valid names', () => {
    const res = validateVoterName('  Rohan   Kumar  ');
    expect(res.ok).toBe(true);
    if (res.ok) {
      expect(res.name).toBe('Rohan Kumar');
      expect(res.normalized).toBe('rohan kumar');
    }
  });

  it('validates product choices strictly', () => {
    expect(isValidChoice('studioflow')).toBe(true);
    expect(isValidChoice('freelance_video')).toBe(true);
    expect(isValidChoice('other')).toBe(false);
    expect(isValidChoice('')).toBe(false);
  });
});

describe('CSV Export Sanitization', () => {
  it('escapes formula injection characters and quotes', () => {
    expect(sanitizeCsvCell('=CMD("calc")')).toBe('"\'=CMD(""calc"")"');
    expect(sanitizeCsvCell('+1234')).toBe('"\'+1234"');
    expect(sanitizeCsvCell('-alert')).toBe('"\'-alert"');
    expect(sanitizeCsvCell('@evil')).toBe('"\'@evil"');
    expect(sanitizeCsvCell('Priya, CSE')).toBe('"Priya, CSE"');
  });
});

describe('Admin Access & Token Security', () => {
  beforeEach(() => {
    process.env.ADMIN_PASSCODE = 'test-admin-passcode-999';
    process.env.ADMIN_SESSION_SECRET = 'test-secret-key-123';
  });

  it('creates and verifies valid admin session tokens', () => {
    const token = createAdminToken();
    expect(verifyAdminToken(token)).toBe(true);
    expect(verifyAdminToken(token + 'tampered')).toBe(false);
    expect(verifyAdminToken('invalid.token')).toBe(false);
  });

  it('unlocks admin access when the configured passcode is entered and rejects wrong names', async () => {
    const badReq = new Request('http://localhost/api/admin-verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'wrong-name' }),
    });
    const badRes = await adminVerifyHandler(badReq);
    expect(badRes.status).toBe(401);

    const goodReq = new Request('http://localhost/api/admin-verify', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: 'test-admin-passcode-999' }),
    });
    const goodRes = await adminVerifyHandler(goodReq);
    expect(goodRes.status).toBe(200);
    const data = (await goodRes.json()) as { authorized: boolean; token: string };
    expect(data.authorized).toBe(true);
    expect(verifyAdminToken(data.token)).toBe(true);
  });

  it('blocks unauthorized requests to admin-votes and admin-export', async () => {
    const unauthVotes = await adminVotesHandler(new Request('http://localhost/api/admin-votes'));
    expect(unauthVotes.status).toBe(401);

    const unauthExport = await adminExportHandler(new Request('http://localhost/api/admin-export'));
    expect(unauthExport.status).toBe(401);
  });
});

describe('Vote Handler (Mocked Supabase)', () => {
  beforeEach(() => {
    vi.resetModules();
    process.env.SUPABASE_URL = 'https://example.supabase.co';
    process.env.SUPABASE_SERVICE_ROLE_KEY = 'fake-service-role-key';
    process.env.ADMIN_PASSCODE = 'test-admin-passcode-999';
  });

  it('redirects to admin without casting a vote when the admin passcode is entered in the voter name field', async () => {
    const { default: voteHandler } = await import('../netlify/functions/vote');
    const req = new Request('http://localhost/api/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        voterName: 'test-admin-passcode-999',
        choice: 'studioflow',
        clientToken: 'client-token-1234567890',
      }),
    });
    const res = await voteHandler(req);
    expect(res.status).toBe(200);
    const json = (await res.json()) as { adminAccess?: boolean; adminToken?: string };
    expect(json.adminAccess).toBe(true);
    expect(typeof json.adminToken).toBe('string');
  });

  it('rejects empty voter name at the API level', async () => {
    const { default: voteHandler } = await import('../netlify/functions/vote');
    const req = new Request('http://localhost/api/vote', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        voterName: '   ',
        choice: 'studioflow',
        clientToken: 'client-token-1234567890',
      }),
    });
    const res = await voteHandler(req);
    expect(res.status).toBe(400);
  });
});
