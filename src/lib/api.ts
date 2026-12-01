import type { ProductId } from '../data/products';

export interface VoteResults {
  totalVotes: number;
  studioflowVotes: number;
  freelanceVideoVotes: number;
  studioflowPercent: number;
  freelanceVideoPercent: number;
  isOpen: boolean;
  updatedAt: string;
}

export interface VoteReceipt {
  id: string;
  voterName: string;
  choice: ProductId;
  createdAt: string;
}

export interface AdminVoteRecord {
  id: string;
  voterName: string;
  choice: ProductId;
  createdAt: string;
}

export interface AdminDashboardData extends VoteResults {
  settingsUpdatedAt: string | null;
  records: AdminVoteRecord[];
}

const CLIENT_TOKEN_KEY = 'rp_vote_client_token';
const VOTE_RECEIPT_KEY = 'rp_vote_receipt';
const ADMIN_TOKEN_KEY = 'rp_admin_token';

export function getOrCreateClientToken(): string {
  let token = localStorage.getItem(CLIENT_TOKEN_KEY);
  if (!token || token.length < 16) {
    token = crypto.randomUUID() + '-' + Date.now().toString(36);
    localStorage.setItem(CLIENT_TOKEN_KEY, token);
  }
  return token;
}

export function getSavedReceipt(): VoteReceipt | null {
  try {
    const raw = localStorage.getItem(VOTE_RECEIPT_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as VoteReceipt;
    if (parsed && parsed.voterName && (parsed.choice === 'studioflow' || parsed.choice === 'freelance_video')) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

export function saveReceipt(receipt: VoteReceipt): void {
  localStorage.setItem(VOTE_RECEIPT_KEY, JSON.stringify(receipt));
}

export function getAdminToken(): string | null {
  return sessionStorage.getItem(ADMIN_TOKEN_KEY);
}

export function setAdminToken(token: string | null): void {
  if (token) {
    sessionStorage.setItem(ADMIN_TOKEN_KEY, token);
  } else {
    sessionStorage.removeItem(ADMIN_TOKEN_KEY);
  }
}

function adminHeaders(): HeadersInit {
  const token = getAdminToken();
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function fetchResults(): Promise<VoteResults> {
  const res = await fetch('/api/results', { cache: 'no-store' });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to load results.');
  }
  return data as VoteResults;
}

export type SubmitVoteResponse =
  | { kind: 'voted'; receipt: VoteReceipt }
  | { kind: 'admin'; token: string };

export async function submitVote(voterName: string, choice: ProductId): Promise<SubmitVoteResponse> {
  const clientToken = getOrCreateClientToken();
  const res = await fetch('/api/vote', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ voterName, choice, clientToken }),
  });

  const data = await res.json();

  if (res.ok && data.adminAccess) {
    setAdminToken(data.adminToken || null);
    return { kind: 'admin', token: data.adminToken };
  }

  if (!res.ok) {
    throw new Error(data.error || 'Unable to submit vote.');
  }

  const receipt = data.vote as VoteReceipt;
  saveReceipt(receipt);
  return { kind: 'voted', receipt };
}

export async function verifyAdminAccess(name: string): Promise<{ authorized: boolean; token?: string }> {
  const res = await fetch('/api/admin-verify', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ name }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Invalid access name.');
  }
  if (data.token) {
    setAdminToken(data.token);
  }
  return data as { authorized: boolean; token?: string };
}

export async function checkAdminSession(): Promise<boolean> {
  const res = await fetch('/api/admin-verify', {
    method: 'GET',
    headers: adminHeaders(),
  });
  if (!res.ok) return false;
  const data = await res.json();
  return Boolean(data.authorized);
}

export async function lockAdminSession(): Promise<void> {
  setAdminToken(null);
  await fetch('/api/admin-verify', { method: 'DELETE' });
}

export async function fetchAdminVotes(): Promise<AdminDashboardData> {
  const res = await fetch('/api/admin-votes', {
    headers: adminHeaders(),
    cache: 'no-store',
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Unauthorized');
  }
  return data as AdminDashboardData;
}

export async function updateVotingStatus(isOpen: boolean): Promise<{ isOpen: boolean; updatedAt: string }> {
  const res = await fetch('/api/admin-settings', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...adminHeaders(),
    },
    body: JSON.stringify({ isOpen }),
  });
  const data = await res.json();
  if (!res.ok) {
    throw new Error(data.error || 'Failed to update voting status.');
  }
  return data as { isOpen: boolean; updatedAt: string };
}

export async function downloadAdminCsv(): Promise<void> {
  const res = await fetch('/api/admin-export', {
    headers: adminHeaders(),
  });
  if (!res.ok) {
    const err = await res.json().catch(() => ({}));
    throw new Error(err.error || 'Failed to export CSV.');
  }
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = `rp-project-votes-${new Date().toISOString().slice(0, 10)}.csv`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
