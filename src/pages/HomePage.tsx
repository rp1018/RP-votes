import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import {
  ArrowDown,
  ArrowRight,
  BarChart3,
  Camera,
  CheckCircle2,
  Film,
  Lock,
  User,
} from 'lucide-react';
import { Navbar } from '../components/Navbar';
import { ProductDetailsSection } from '../components/ProductDetailsSection';
import { PRODUCTS, type ProductId } from '../data/products';
import {
  fetchResults,
  getSavedReceipt,
  submitVote,
  type VoteReceipt,
} from '../lib/api';

export function HomePage() {
  const navigate = useNavigate();
  const [voterName, setVoterName] = useState('');
  const [isOpen, setIsOpen] = useState(true);
  const [statusLoading, setStatusLoading] = useState(true);
  const [submittingChoice, setSubmittingChoice] = useState<ProductId | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<VoteReceipt | null>(() => getSavedReceipt());

  useEffect(() => {
    let active = true;
    fetchResults()
      .then((res) => {
        if (active) {
          setIsOpen(res.isOpen);
        }
      })
      .catch(() => {
        // Keep default open if results endpoint isn't configured yet
      })
      .finally(() => {
        if (active) setStatusLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const trimmedName = voterName.trim();
  const hasValidName = trimmedName.length >= 2;

  async function handleVote(choice: ProductId) {
    setError(null);

    if (!trimmedName) {
      setError('Please enter your name before voting.');
      return;
    }

    if (trimmedName.length < 2) {
      setError('Please enter at least 2 characters for your name.');
      return;
    }

    setSubmittingChoice(choice);
    try {
      const result = await submitVote(trimmedName, choice);
      if (result.kind === 'admin') {
        navigate('/admin');
        return;
      }
      setReceipt(result.receipt);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit your vote.');
    } finally {
      setSubmittingChoice(null);
    }
  }

  function handleNameKeyDown(e: React.KeyboardEvent<HTMLInputElement>) {
    if (e.key === 'Enter') {
      e.preventDefault();
      // If user entered the admin access name, trigger verification via vote endpoint shortcut
      if (trimmedName.length >= 2) {
        void handleVote('studioflow');
      } else {
        setError('Please enter your name before voting.');
      }
    }
  }

  return (
    <div className="min-h-screen bg-[#090A0D] bg-architectural-grid text-[#F4F5F7]">
      <Navbar isOpen={isOpen} />

      <main className="mx-auto max-w-6xl px-4 pb-24 pt-12 sm:px-6 sm:pt-16">
        {/* Hero Section */}
        <section className="animate-fade-up mx-auto max-w-3xl text-center">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-[#111318] px-3.5 py-1.5 text-xs font-medium text-[#9BA1AE]">
            <span>Two Separate Software Ideas</span>
            <span className="text-white/20">•</span>
            <span>One Vote Per Person</span>
          </div>

          <h1 className="mt-6 text-3xl font-semibold tracking-tight text-[#F4F5F7] sm:text-5xl sm:leading-[1.12]">
            Which product idea has greater potential?
          </h1>

          <p className="mx-auto mt-5 max-w-2xl text-base leading-relaxed text-[#9BA1AE] sm:text-lg">
            Read both product ideas below in simple everyday terms. Once you understand how each one works, enter your name at the bottom and cast your vote.
          </p>

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a
              href="#compare-cards"
              className="inline-flex items-center gap-2 rounded-lg bg-[#F4F5F7] px-5 py-2.5 text-sm font-medium text-[#090A0D] transition-colors hover:bg-white"
            >
              <span>Explore Both Ideas</span>
              <ArrowDown className="h-4 w-4" />
            </a>
            <Link
              to="/results"
              className="inline-flex items-center gap-2 rounded-lg border border-white/[0.12] bg-[#111318] px-5 py-2.5 text-sm font-medium text-[#F4F5F7] transition-colors hover:border-white/25 hover:bg-[#171A21]"
            >
              <BarChart3 className="h-4 w-4 text-[#9BA1AE]" />
              <span>View Live Results</span>
            </Link>
          </div>
        </section>

        {/* Side-by-Side Comparison Cards */}
        <section id="compare-cards" className="mt-16 scroll-mt-24">
          <div className="mb-6 flex items-center justify-between">
            <div>
              <h2 className="text-lg font-semibold text-[#F4F5F7] sm:text-xl">
                Quick Overview
              </h2>
              <p className="mt-1 text-sm text-[#9BA1AE]">
                Two completely independent products—compare them side by side before reading the full details.
              </p>
            </div>
          </div>

          <div className="grid gap-6 md:grid-cols-2">
            {PRODUCTS.map((product) => {
              const isStudio = product.id === 'studioflow';
              const Icon = isStudio ? Camera : Film;
              const accentText = isStudio ? 'text-[#D4A853]' : 'text-[#6BA4E8]';
              const accentBorder = isStudio ? 'border-[#D4A853]/30' : 'border-[#6BA4E8]/30';
              const accentBg = isStudio ? 'bg-[#D4A853]/10' : 'bg-[#6BA4E8]/10';

              return (
                <article
                  key={product.id}
                  className="flex flex-col justify-between rounded-2xl border border-white/[0.08] bg-[#111318] p-6 transition-colors hover:border-white/[0.16] sm:p-8"
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-md border px-2.5 py-1 text-xs font-medium ${accentBorder} ${accentBg} ${accentText}`}
                      >
                        <Icon className="h-3.5 w-3.5" />
                        {product.badge}
                      </span>
                      <span className="text-xs text-[#666D7A]">Independent Product</span>
                    </div>

                    <h3 className="mt-5 text-2xl font-semibold tracking-tight text-[#F4F5F7]">
                      {product.name}
                    </h3>
                    <p className="mt-2 text-sm font-medium text-[#D1D5DB]">
                      {product.tagline}
                    </p>
                    <p className="mt-4 text-sm leading-relaxed text-[#9BA1AE]">
                      {product.summary}
                    </p>

                    <div className="mt-6 border-t border-white/[0.06] pt-5">
                      <p className="text-xs font-medium uppercase tracking-wider text-[#666D7A]">
                        Key Highlights
                      </p>
                      <ul className="mt-3 space-y-2">
                        {product.features.slice(0, 4).map((f) => (
                          <li key={f.title} className="flex items-center gap-2 text-sm text-[#D1D5DB]">
                            <span
                              className={`h-1.5 w-1.5 rounded-full ${
                                isStudio ? 'bg-[#D4A853]' : 'bg-[#6BA4E8]'
                              }`}
                            />
                            {f.title}
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>

                  <div className="mt-8 flex items-center gap-3">
                    <a
                      href={`#details-${product.id}`}
                      className="inline-flex w-full items-center justify-center gap-2 rounded-lg border border-white/[0.12] bg-[#171A21] px-4 py-2.5 text-sm font-medium text-[#F4F5F7] transition-colors hover:border-white/25 hover:bg-white/[0.06]"
                    >
                      <span>Read Full Details</span>
                      <ArrowRight className="h-4 w-4 text-[#9BA1AE]" />
                    </a>
                  </div>
                </article>
              );
            })}
          </div>
        </section>

        {/* Dedicated Product Details Sections */}
        <div className="mt-16">
          <div className="mb-6">
            <h2 className="text-lg font-semibold text-[#F4F5F7] sm:text-xl">
              Full Product Breakdown
            </h2>
            <p className="mt-1 text-sm text-[#9BA1AE]">
              Everything you need to know about each product before making your decision.
            </p>
          </div>
          <ProductDetailsSection />
        </div>

        {/* Voting Section */}
        <section
          id="vote-section"
          className="mt-16 scroll-mt-24 rounded-2xl border border-white/[0.1] bg-[#111318] p-6 sm:p-10"
        >
          <div className="mx-auto max-w-2xl">
            <div className="text-center">
              <span className="inline-flex items-center rounded-md border border-white/[0.08] bg-[#171A21] px-2.5 py-1 text-xs font-medium text-[#9BA1AE]">
                Cast Your Vote
              </span>
              <h2 className="mt-4 text-2xl font-semibold tracking-tight text-[#F4F5F7] sm:text-3xl">
                Ready to choose?
              </h2>
              <p className="mt-2 text-sm text-[#9BA1AE]">
                Enter your name first, then select the product idea you believe has greater potential.
              </p>
            </div>

            {!statusLoading && !isOpen ? (
              <div className="mt-8 rounded-xl border border-red-500/20 bg-red-500/[0.06] p-6 text-center">
                <Lock className="mx-auto h-6 w-6 text-red-400" />
                <h3 className="mt-3 text-base font-semibold text-[#F4F5F7]">
                  Voting is currently closed
                </h3>
                <p className="mt-1 text-sm text-[#9BA1AE]">
                  The administrator has closed voting for now. You can still view the final results.
                </p>
                <Link
                  to="/results"
                  className="mt-5 inline-flex items-center gap-2 rounded-lg bg-[#F4F5F7] px-4 py-2 text-sm font-medium text-[#090A0D] transition-colors hover:bg-white"
                >
                  <span>View Results</span>
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            ) : receipt ? (
              <div className="mt-8 rounded-xl border border-emerald-500/25 bg-emerald-500/[0.05] p-6 text-center sm:p-8">
                <CheckCircle2 className="mx-auto h-8 w-8 text-emerald-400" />
                <h3 className="mt-3 text-lg font-semibold text-[#F4F5F7]">
                  Thank you, {receipt.voterName}!
                </h3>
                <p className="mt-1.5 text-sm text-[#9BA1AE]">
                  Your vote for{' '}
                  <span className="font-semibold text-[#F4F5F7]">
                    {receipt.choice === 'studioflow'
                      ? 'StudioFlow'
                      : 'Freelance Video Platform'}
                  </span>{' '}
                  has been recorded.
                </p>
                <p className="font-mono-num mt-2 text-xs text-[#666D7A]">
                  Recorded on {new Date(receipt.createdAt).toLocaleString()}
                </p>
                <div className="mt-6 flex justify-center">
                  <Link
                    to="/results"
                    className="inline-flex items-center gap-2 rounded-lg bg-[#F4F5F7] px-5 py-2.5 text-sm font-medium text-[#090A0D] transition-colors hover:bg-white"
                  >
                    <BarChart3 className="h-4 w-4" />
                    <span>See Live Results</span>
                  </Link>
                </div>
              </div>
            ) : (
              <div className="mt-8 space-y-6">
                {/* Name Input */}
                <div>
                  <label
                    htmlFor="voter-name"
                    className="block text-xs font-medium uppercase tracking-wider text-[#9BA1AE]"
                  >
                    Your Name <span className="text-red-400">*</span>
                  </label>
                  <div className="relative mt-2">
                    <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[#666D7A]" />
                    <input
                      id="voter-name"
                      type="text"
                      value={voterName}
                      onChange={(e) => {
                        setVoterName(e.target.value);
                        if (error) setError(null);
                      }}
                      onKeyDown={handleNameKeyDown}
                      placeholder="Enter your full name"
                      maxLength={80}
                      autoComplete="name"
                      className="w-full rounded-xl border border-white/[0.12] bg-[#0B0D10] py-3 pl-10 pr-4 text-sm text-[#F4F5F7] placeholder-[#666D7A] outline-none transition-colors focus:border-white/35"
                    />
                  </div>
                  {!hasValidName && (
                    <p className="mt-2 text-xs text-[#666D7A]">
                      You must enter your name before you can submit a vote.
                    </p>
                  )}
                </div>

                {error && (
                  <div
                    role="alert"
                    className="rounded-xl border border-red-500/25 bg-red-500/[0.08] px-4 py-3 text-sm text-red-300"
                  >
                    {error}
                  </div>
                )}

                {/* Vote Buttons */}
                <div className="grid gap-4 sm:grid-cols-2">
                  <button
                    type="button"
                    disabled={!hasValidName || submittingChoice !== null}
                    onClick={() => void handleVote('studioflow')}
                    className="group flex flex-col items-start rounded-xl border border-[#D4A853]/30 bg-[#0B0D10] p-5 text-left transition-all hover:border-[#D4A853]/70 hover:bg-[#D4A853]/[0.06] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-[#D4A853]/30 disabled:hover:bg-[#0B0D10]"
                  >
                    <span className="text-xs font-medium text-[#D4A853]">Idea 01</span>
                    <span className="mt-1 text-base font-semibold text-[#F4F5F7]">
                      {submittingChoice === 'studioflow'
                        ? 'Submitting vote...'
                        : 'Vote for StudioFlow'}
                    </span>
                    <span className="mt-1 text-xs text-[#9BA1AE]">
                      Wedding & event studio management
                    </span>
                  </button>

                  <button
                    type="button"
                    disabled={!hasValidName || submittingChoice !== null}
                    onClick={() => void handleVote('freelance_video')}
                    className="group flex flex-col items-start rounded-xl border border-[#6BA4E8]/30 bg-[#0B0D10] p-5 text-left transition-all hover:border-[#6BA4E8]/70 hover:bg-[#6BA4E8]/[0.06] disabled:cursor-not-allowed disabled:opacity-45 disabled:hover:border-[#6BA4E8]/30 disabled:hover:bg-[#0B0D10]"
                  >
                    <span className="text-xs font-medium text-[#6BA4E8]">Idea 02</span>
                    <span className="mt-1 text-base font-semibold text-[#F4F5F7]">
                      {submittingChoice === 'freelance_video'
                        ? 'Submitting vote...'
                        : 'Vote for Freelance Video Platform'}
                    </span>
                    <span className="mt-1 text-xs text-[#9BA1AE]">
                      Video review, revisions & payment
                    </span>
                  </button>
                </div>
              </div>
            )}
          </div>
        </section>
      </main>
    </div>
  );
}
