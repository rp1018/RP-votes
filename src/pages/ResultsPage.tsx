import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { fetchResults, type VoteResults } from '../lib/api';

export function ResultsPage() {
  const [results, setResults] = useState<VoteResults | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadResults = useCallback(async (isManual = false) => {
    if (isManual) setRefreshing(true);
    try {
      const data = await fetchResults();
      setResults(data);
      setError(null);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load results.');
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    void loadResults();
    const interval = setInterval(() => {
      void loadResults();
    }, 10000);

    const onFocus = () => {
      void loadResults();
    };
    window.addEventListener('focus', onFocus);

    return () => {
      clearInterval(interval);
      window.removeEventListener('focus', onFocus);
    };
  }, [loadResults]);

  const total = results?.totalVotes ?? 0;
  const sfVotes = results?.studioflowVotes ?? 0;
  const fvVotes = results?.freelanceVideoVotes ?? 0;
  const sfPct = results?.studioflowPercent ?? 0;
  const fvPct = results?.freelanceVideoPercent ?? 0;

  return (
    <div className="min-h-screen bg-[#090A0D] bg-architectural-grid text-[#F4F5F7]">
      <Navbar isOpen={results?.isOpen ?? true} />

      <main className="mx-auto max-w-5xl px-4 pb-24 pt-12 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-xs font-medium text-[#9BA1AE] transition-colors hover:text-[#F4F5F7]"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span>Back to Ideas & Vote</span>
            </Link>
            <h1 className="mt-3 text-2xl font-semibold tracking-tight text-[#F4F5F7] sm:text-3xl">
              Live Voting Results
            </h1>
            <p className="mt-1 text-sm text-[#9BA1AE]">
              Aggregate vote counts update automatically every 10 seconds. Individual voter names are kept private.
            </p>
          </div>

          <button
            type="button"
            onClick={() => void loadResults(true)}
            disabled={refreshing}
            className="inline-flex items-center gap-2 self-start rounded-lg border border-white/[0.12] bg-[#111318] px-3.5 py-2 text-xs font-medium text-[#F4F5F7] transition-colors hover:border-white/25 hover:bg-[#171A21] disabled:opacity-50"
          >
            <RefreshCw className={`h-3.5 w-3.5 ${refreshing ? 'animate-spin' : ''}`} />
            <span>Refresh</span>
          </button>
        </div>

        {error && (
          <div className="mt-6 rounded-xl border border-red-500/25 bg-red-500/[0.08] px-4 py-3 text-sm text-red-300">
            {error}
          </div>
        )}

        {loading ? (
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="h-32 animate-pulse rounded-2xl border border-white/[0.08] bg-[#111318]"
              />
            ))}
          </div>
        ) : (
          <div className="animate-fade-up mt-8 space-y-6">
            {/* Top Summary Metrics */}
            <div className="grid gap-4 sm:grid-cols-3">
              <div className="rounded-2xl border border-white/[0.08] bg-[#111318] p-6">
                <p className="text-xs font-medium uppercase tracking-wider text-[#9BA1AE]">
                  Total Votes
                </p>
                <p className="font-mono-num mt-3 text-4xl font-semibold text-[#F4F5F7]">
                  {total}
                </p>
                <p className="mt-2 text-xs text-[#666D7A]">
                  {results?.isOpen ? 'Voting is currently open' : 'Voting is closed'}
                </p>
              </div>

              <div className="rounded-2xl border border-[#D4A853]/25 bg-[#111318] p-6">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium uppercase tracking-wider text-[#D4A853]">
                    StudioFlow
                  </p>
                  <span className="font-mono-num text-xs font-medium text-[#D4A853]">
                    {sfPct}%
                  </span>
                </div>
                <p className="font-mono-num mt-3 text-4xl font-semibold text-[#F4F5F7]">
                  {sfVotes}
                </p>
                <p className="mt-2 text-xs text-[#666D7A]">
                  {sfVotes === 1 ? '1 vote' : `${sfVotes} votes`}
                </p>
              </div>

              <div className="rounded-2xl border border-[#6BA4E8]/25 bg-[#111318] p-6">
                <div className="flex items-center justify-between">
                  <p className="text-xs font-medium uppercase tracking-wider text-[#6BA4E8]">
                    Freelance Video Platform
                  </p>
                  <span className="font-mono-num text-xs font-medium text-[#6BA4E8]">
                    {fvPct}%
                  </span>
                </div>
                <p className="font-mono-num mt-3 text-4xl font-semibold text-[#F4F5F7]">
                  {fvVotes}
                </p>
                <p className="mt-2 text-xs text-[#666D7A]">
                  {fvVotes === 1 ? '1 vote' : `${fvVotes} votes`}
                </p>
              </div>
            </div>

            {/* Comparison Chart */}
            <div className="rounded-2xl border border-white/[0.08] bg-[#111318] p-6 sm:p-8">
              <div className="flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
                <h2 className="text-base font-semibold text-[#F4F5F7]">
                  Vote Share Comparison
                </h2>
                {results?.updatedAt && (
                  <span className="font-mono-num text-xs text-[#666D7A]">
                    Last updated: {new Date(results.updatedAt).toLocaleTimeString()}
                  </span>
                )}
              </div>

              {total === 0 ? (
                <div className="mt-8 rounded-xl border border-dashed border-white/[0.1] bg-[#0B0D10] py-12 text-center">
                  <p className="text-sm font-medium text-[#9BA1AE]">No votes recorded yet.</p>
                  <p className="mt-1 text-xs text-[#666D7A]">
                    Real votes will appear here as soon as participants submit their choices.
                  </p>
                </div>
              ) : (
                <div className="mt-8 space-y-8">
                  {/* Stacked Split Bar */}
                  <div>
                    <div className="flex h-4 w-full overflow-hidden rounded-full bg-[#1C2029]">
                      {sfPct > 0 && (
                        <div
                          className="h-full bg-[#D4A853] transition-all duration-500"
                          style={{ width: `${sfPct}%` }}
                          title={`StudioFlow: ${sfPct}%`}
                        />
                      )}
                      {fvPct > 0 && (
                        <div
                          className="h-full bg-[#6BA4E8] transition-all duration-500"
                          style={{ width: `${fvPct}%` }}
                          title={`Freelance Video Platform: ${fvPct}%`}
                        />
                      )}
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-4 text-xs text-[#9BA1AE]">
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-sm bg-[#D4A853]" />
                        <span>StudioFlow ({sfPct}%)</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className="h-2.5 w-2.5 rounded-sm bg-[#6BA4E8]" />
                        <span>Freelance Video Platform ({fvPct}%)</span>
                      </div>
                    </div>
                  </div>

                  {/* Individual Horizontal Bar Chart */}
                  <div className="space-y-5 border-t border-white/[0.06] pt-6">
                    <div>
                      <div className="mb-2 flex items-center justify-between text-sm">
                        <span className="font-medium text-[#F4F5F7]">StudioFlow</span>
                        <span className="font-mono-num text-xs text-[#9BA1AE]">
                          {sfVotes} votes ({sfPct}%)
                        </span>
                      </div>
                      <div className="h-3 w-full overflow-hidden rounded-md bg-[#0B0D10]">
                        <div
                          className="h-full rounded-md bg-[#D4A853] transition-all duration-500"
                          style={{ width: `${sfPct}%` }}
                        />
                      </div>
                    </div>

                    <div>
                      <div className="mb-2 flex items-center justify-between text-sm">
                        <span className="font-medium text-[#F4F5F7]">
                          Freelance Video Platform
                        </span>
                        <span className="font-mono-num text-xs text-[#9BA1AE]">
                          {fvVotes} votes ({fvPct}%)
                        </span>
                      </div>
                      <div className="h-3 w-full overflow-hidden rounded-md bg-[#0B0D10]">
                        <div
                          className="h-full rounded-md bg-[#6BA4E8] transition-all duration-500"
                          style={{ width: `${fvPct}%` }}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
