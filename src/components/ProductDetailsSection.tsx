import { AlertCircle, CheckCircle2, Layers } from 'lucide-react';
import { FREELANCE_VIDEO, STUDIOFLOW, type ProductIdea } from '../data/products';

function ProductDetailBlock({ product }: { product: ProductIdea }) {
  const isStudio = product.id === 'studioflow';
  const accentText = isStudio ? 'text-[#D4A853]' : 'text-[#6BA4E8]';
  const accentBorder = isStudio ? 'border-[#D4A853]/30' : 'border-[#6BA4E8]/30';
  const accentBg = isStudio ? 'bg-[#D4A853]/10' : 'bg-[#6BA4E8]/10';

  return (
    <section
      id={`details-${product.id}`}
      className="scroll-mt-24 rounded-2xl border border-white/[0.08] bg-[#111318] p-6 sm:p-10"
    >
      {/* Header */}
      <div className="flex flex-col gap-4 border-b border-white/[0.08] pb-8 md:flex-row md:items-end md:justify-between">
        <div className="max-w-2xl space-y-3">
          <div className="flex items-center gap-2.5">
            <span
              className={`inline-flex items-center rounded-md border px-2.5 py-0.5 text-xs font-medium ${accentBorder} ${accentBg} ${accentText}`}
            >
              {product.badge}
            </span>
            <span className="text-xs text-[#9BA1AE]">{product.audience}</span>
          </div>
          <h2 className="text-2xl font-semibold tracking-tight text-[#F4F5F7] sm:text-3xl">
            {product.name}
          </h2>
          <p className="text-base leading-relaxed text-[#9BA1AE]">{product.tagline}</p>
        </div>

        <a
          href="#vote-section"
          className="inline-flex shrink-0 items-center justify-center rounded-lg border border-white/15 bg-[#171A21] px-4 py-2.5 text-xs font-medium text-[#F4F5F7] transition-colors hover:border-white/30 hover:bg-white/[0.06]"
        >
          Jump to Vote
        </a>
      </div>

      {/* Problem & Solution */}
      <div className="mt-8 grid gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-white/[0.06] bg-[#0B0D10] p-5 sm:p-6">
          <h3 className="text-sm font-semibold text-[#F4F5F7]">{product.problemTitle}</h3>
          <p className="mt-2.5 text-sm leading-relaxed text-[#9BA1AE]">
            {product.problemDescription}
          </p>
        </div>
        <div className="rounded-xl border border-white/[0.06] bg-[#0B0D10] p-5 sm:p-6">
          <h3 className="text-sm font-semibold text-[#F4F5F7]">How {product.name} helps</h3>
          <p className="mt-2.5 text-sm leading-relaxed text-[#9BA1AE]">
            {product.solutionSummary}
          </p>
        </div>
      </div>

      {/* Step-by-step Workflow (for Freelance Video Platform) */}
      {product.workflowSteps && product.workflowSteps.length > 0 && (
        <div className="mt-8">
          <div className="mb-4 flex items-center gap-2">
            <Layers className={`h-4 w-4 ${accentText}`} />
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#F4F5F7]">
              How it works — Step by step
            </h3>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {product.workflowSteps.map((step, index) => (
              <div
                key={index}
                className="flex items-start gap-3.5 rounded-xl border border-white/[0.06] bg-[#0B0D10] p-4"
              >
                <span
                  className={`font-mono-num flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-xs font-medium ${accentBorder} ${accentBg} ${accentText}`}
                >
                  {index + 1}
                </span>
                <p className="text-sm leading-relaxed text-[#D1D5DB]">{step}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Main Features */}
      <div className="mt-8">
        <h3 className="mb-4 text-sm font-semibold uppercase tracking-wider text-[#F4F5F7]">
          Main features
        </h3>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {product.features.map((feat) => (
            <div
              key={feat.title}
              className="rounded-xl border border-white/[0.06] bg-[#0B0D10] p-4 transition-colors hover:border-white/[0.12]"
            >
              <div className="flex items-start gap-2">
                <CheckCircle2 className={`mt-0.5 h-4 w-4 shrink-0 ${accentText}`} />
                <h4 className="text-sm font-medium text-[#F4F5F7]">{feat.title}</h4>
              </div>
              <p className="mt-2 text-xs leading-relaxed text-[#9BA1AE]">{feat.description}</p>
            </div>
          ))}
        </div>
      </div>

      {/* Important Note (for Freelance Video Platform) */}
      {product.importantNote && (
        <div className="mt-6 flex items-start gap-3 rounded-xl border border-white/[0.08] bg-[#151820] p-4">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#9BA1AE]" />
          <p className="text-xs leading-relaxed text-[#9BA1AE]">{product.importantNote}</p>
        </div>
      )}
    </section>
  );
}

export function ProductDetailsSection() {
  return (
    <div className="space-y-8">
      <ProductDetailBlock product={STUDIOFLOW} />
      <ProductDetailBlock product={FREELANCE_VIDEO} />
    </div>
  );
}
