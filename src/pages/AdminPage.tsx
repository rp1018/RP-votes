import { useCallback, useEffect, useState } from 'react';
import {
  Download,
  Lock,
  RefreshCw,
  Search,
  Shield,
  ToggleLeft,
  ToggleRight,
  Unlock,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import {
  checkAdminSession,
  downloadAdminCsv,
  fetchAdminVotes,
  lockAdminSession,
  updateVotingStatus,
  verifyAdminAccess,
  type AdminDashboardData,
} from '../lib/api';

export function AdminPage() {
  const [authorized, setAuthorized] = useState<boolean | null>(null);
  const [accessName, setAccessName] = useState('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [verifying, setVerifying] = useState(false);

  const [data, setData] = useState<AdminDashboardData | null>(null);
  const [loadingData, setLoadingData] = useState(false);
  const [toggling, setToggling] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [actionError, setActionError] = useState<string | null>(null);

  const loadDashboard = useCallback(async () => {
    setLoadingData(true);
    setActionError(null);
    try {
      const res = await fetchAdminVotes();
      setData(res);
      setAuthorized(true);
    } catch {
      setAuthorized(false);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    let active = true;
    checkAdminSession().then((ok) => {
      if (!active) return;
      if (ok) {
        void loadDashboard();
      } else {
        setAuthorized(false);
      }
    });
    return () => {
      active = false;
    };
  }, [loadDashboard]);

  async function handleUnlock(e: React.FormEvent) {
    e.preventDefault();
    setAuthError(null);
    const trimmed = accessName.trim();
    if (!trimmed) {
      setAuthError('Please enter your admin access name.');
      return;
    }

    setVerifying(true);
    try {
      await verifyAdminAccess(trimmed);
      setAccessName('');
      await loadDashboard();
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Access denied.');
    } finally {
      setVerifying(false);
    }
  }

  async function handleToggleVoting() {
    if (!data) return;
    setToggling(true);
    setActionError(null);
    try {
      const updated = await updateVotingStatus(!data.isOpen);
      setData((prev) =>
        prev ? { ...prev, isOpen: updated.isOpen, settingsUpdatedAt: updated.updatedAt } : prev
      );
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to update voting status.');
    } finally {
      setToggling(false);
    }
  }

  async function handleExportCsv() {
    setExporting(true);
    setActionError(null);
    try {
      await downloadAdminCsv();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : 'Failed to export CSV.');
    } finally {
      setExporting(false);
    }
  }

  async function handleLock() {
    await lockAdminSession();
    setData(null);
    setAuthorized(false);
  }

  const filteredRecords = (data?.records ?? []).filter((r) =>
    r.voterName.toLowerCase().includes(searchQuery.trim().toLowerCase())
  );

  return (
    <div className="min-h-screen bg-[#090A0D] bg-architectural-grid text-[#F4F5F7]">
      <Navbar isOpen={data?.isOpen ?? true} />

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-12 sm:px-6">
        {authorized === null ? (
          <div className="mx-auto max-w-md rounded-2xl border border-white/[0.08] bg-[#111318] p-8 text-center">
            <p className="text-sm text-[#9BA1AE]">Checking admin access...</p>
          </div>
        ) : !authorized ? (
          <div className="animate-fade-up mx-auto max-w-md rounded-2xl border border-white/[0.08] bg-[#111318] p-6 sm:p-8">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-white/[0.1] bg-[#171A21]">
              <Shield className="h-5 w-5 text-[#F4F5F7]" />
            </div>
            <h1 className="mt-5 text-xl font-semibold text-[#F4F5F7]">Admin Access</h1>
            <p className="mt-1.5 text-sm text-[#9BA1AE]">
              Enter your admin name to open the dashboard and view individual voting records.
            </p>

            <form onSubmit={handleUnlock} className="mt-6 space-y-4">
              <div>
                <label
                  htmlFor="admin-access-name"
                  className="block text-xs font-medium uppercase tracking-wider text-[#9BA1AE]"
                >
                  Name / Access Code
                </label>
                <input
                  id="admin-access-name"
                  type="password"
                  value={accessName}
                  onChange={(e) => {
                    setAccessName(e.target.value);
                    if (authError) setAuthError(null);
                  }}
                  placeholder="Enter admin name"
                  autoFocus
                  className="mt-2 w-full rounded-xl border border-white/[0.12] bg-[#0B0D10] px-4 py-3 text-sm text-[#F4F5F7] placeholder-[#666D7A] outline-none transition-colors focus:border-white/35"
                />
              </div>

              {authError && (
                <div className="rounded-lg border border-red-500/25 bg-red-500/[0.08] px-3.5 py-2.5 text-xs text-red-300">
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={verifying}
                className="w-full rounded-xl bg-[#F4F5F7] py-2.5 text-sm font-medium text-[#090A0D] transition-colors hover:bg-white disabled:opacity-50"
              >
                {verifying ? 'Opening...' : 'Open Admin Dashboard'}
              </button>
            </form>
          </div>
        ) : (
          <div className="animate-fade-up space-y-8">
            {/* Header & Controls */}
            <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-6 md:flex-row md:items-center md:justify-between">
              <div>
                <h1 className="text-2xl font-semibold tracking-tight text-[#F4F5F7] sm:text-3xl">
                  Admin Dashboard
                </h1>
                <p className="mt-1 text-sm text-[#9BA1AE]">
                  Manage voting status, inspect voter records, and export results.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => void handleToggleVoting()}
                  disabled={toggling || !data}
                  className={`inline-flex items-center gap-2 rounded-lg border px-3.5 py-2 text-xs font-medium transition-colors ${
                    data?.isOpen
                      ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300 hover:bg-emerald-500/15'
                      : 'border-red-500/30 bg-red-500/10 text-red-300 hover:bg-red-500/15'
                  }`}
                >
                  {data?.isOpen ? (
                    <>
                      <ToggleRight className="h-4 w-4" />
                      <span>Voting Open (Click to Close)</span>
                    </>
                  ) : (
                    <>
                      <ToggleLeft className="h-4 w-4" />
                      <span>Voting Closed (Click to Open)</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => void handleExportCsv()}
                  disabled={exporting}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-[#111318] px-3.5 py-2 text-xs font-medium text-[#F4F5F7] transition-colors hover:border-white/25 hover:bg-[#171A21] disabled:opacity-50"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>{exporting ? 'Exporting...' : 'Export CSV'}</span>
                </button>

                <button
                  type="button"
                  onClick={() => void loadDashboard()}
                  disabled={loadingData}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-[#111318] px-3.5 py-2 text-xs font-medium text-[#F4F5F7] transition-colors hover:border-white/25 hover:bg-[#171A21] disabled:opacity-50"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${loadingData ? 'animate-spin' : ''}`} />
                  <span>Refresh</span>
                </button>

                <button
                  type="button"
                  onClick={() => void handleLock()}
                  className="inline-flex items-center gap-2 rounded-lg border border-white/[0.08] bg-[#111318] px-3 py-2 text-xs font-medium text-[#9BA1AE] transition-colors hover:text-[#F4F5F7]"
                  title="Lock Admin Dashboard"
                >
                  <Lock className="h-3.5 w-3.5" />
                  <span>Lock</span>
                </button>
              </div>
            </div>

            {actionError && (
              <div className="rounded-xl border border-red-500/25 bg-red-500/[0.08] px-4 py-3 text-sm text-red-300">
                {actionError}
              </div>
            )}

            {/* Stats Row */}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
              <div className="rounded-2xl border border-white/[0.08] bg-[#111318] p-5">
                <p className="text-xs font-medium uppercase tracking-wider text-[#9BA1AE]">
                  Total Votes
                </p>
                <p className="font-mono-num mt-2 text-3xl font-semibold text-[#F4F5F7]">
                  {data?.totalVotes ?? 0}
                </p>
              </div>

              <div className="rounded-2xl border border-[#D4A853]/25 bg-[#111318] p-5">
                <p className="text-xs font-medium uppercase tracking-wider text-[#D4A853]">
                  StudioFlow
                </p>
                <div className="mt-2 flex items-baseline justify-between">
                  <p className="font-mono-num text-3xl font-semibold text-[#F4F5F7]">
                    {data?.studioflowVotes ?? 0}
                  </p>
                  <span className="font-mono-num text-sm text-[#D4A853]">
                    {data?.studioflowPercent ?? 0}%
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-[#6BA4E8]/25 bg-[#111318] p-5">
                <p className="text-xs font-medium uppercase tracking-wider text-[#6BA4E8]">
                  Freelance Video
                </p>
                <div className="mt-2 flex items-baseline justify-between">
                  <p className="font-mono-num text-3xl font-semibold text-[#F4F5F7]">
                    {data?.freelanceVideoVotes ?? 0}
                  </p>
                  <span className="font-mono-num text-sm text-[#6BA4E8]">
                    {data?.freelanceVideoPercent ?? 0}%
                  </span>
                </div>
              </div>

              <div className="rounded-2xl border border-white/[0.08] bg-[#111318] p-5">
                <p className="text-xs font-medium uppercase tracking-wider text-[#9BA1AE]">
                  Status
                </p>
                <div className="mt-2 flex items-center gap-2">
                  {data?.isOpen ? (
                    <>
                      <Unlock className="h-5 w-5 text-emerald-400" />
                      <span className="text-lg font-semibold text-emerald-300">Open</span>
                    </>
                  ) : (
                    <>
                      <Lock className="h-5 w-5 text-red-400" />
                      <span className="text-lg font-semibold text-red-300">Closed</span>
                    </>
                  )}
                </div>
              </div>
            </div>

            {/* Individual Voter Records Table */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#111318]">
              <div className="flex flex-col gap-3 border-b border-white/[0.08] p-5 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <h2 className="text-base font-semibold text-[#F4F5F7]">
                    Individual Voting Records
                  </h2>
                  <p className="text-xs text-[#9BA1AE]">
                    Only visible to the administrator.
                  </p>
                </div>

                <div className="relative w-full sm:w-64">
                  <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-[#666D7A]" />
                  <input
                    type="text"
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    placeholder="Filter by voter name..."
                    className="w-full rounded-lg border border-white/[0.1] bg-[#0B0D10] py-2 pl-8 pr-3 text-xs text-[#F4F5F7] placeholder-[#666D7A] outline-none focus:border-white/30"
                  />
                </div>
              </div>

              <div className="overflow-x-auto">
                <table className="w-full text-left text-sm">
                  <thead>
                    <tr className="border-b border-white/[0.06] text-xs font-medium uppercase tracking-wider text-[#666D7A]">
                      <th className="px-5 py-3.5">#</th>
                      <th className="px-5 py-3.5">Voter Name</th>
                      <th className="px-5 py-3.5">Selected Product</th>
                      <th className="px-5 py-3.5">Timestamp</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-white/[0.05]">
                    {filteredRecords.length === 0 ? (
                      <tr>
                        <td colSpan={4} className="px-5 py-10 text-center text-sm text-[#666D7A]">
                          {data?.records.length === 0
                            ? 'No votes have been submitted yet.'
                            : 'No matching voter records found.'}
                        </td>
                      </tr>
                    ) : (
                      filteredRecords.map((record, idx) => {
                        const isStudio = record.choice === 'studioflow';
                        return (
                          <tr key={record.id} className="hover:bg-white/[0.02]">
                            <td className="font-mono-num px-5 py-3.5 text-xs text-[#666D7A]">
                              {idx + 1}
                            </td>
                            <td className="px-5 py-3.5 font-medium text-[#F4F5F7]">
                              {record.voterName}
                            </td>
                            <td className="px-5 py-3.5">
                              <span
                                className={`inline-flex items-center rounded-md border px-2 py-0.5 text-xs font-medium ${
                                  isStudio
                                    ? 'border-[#D4A853]/30 bg-[#D4A853]/10 text-[#D4A853]'
                                    : 'border-[#6BA4E8]/30 bg-[#6BA4E8]/10 text-[#6BA4E8]'
                                }`}
                              >
                                {isStudio ? 'StudioFlow' : 'Freelance Video Platform'}
                              </span>
                            </td>
                            <td className="font-mono-num px-5 py-3.5 text-xs text-[#9BA1AE]">
                              {new Date(record.createdAt).toLocaleString()}
                            </td>
                          </tr>
                        );
                      })
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
