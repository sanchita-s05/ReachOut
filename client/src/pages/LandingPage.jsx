import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileText, Compass, PenLine, ShieldCheck, ExternalLink } from 'lucide-react';
import { ReachoutLogo, CompanyMark } from '../components/BrandMark.jsx';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141619]">
      {/* Top Navbar */}
      <header className="border-b border-[#E6E4DD] bg-[#FAF9F6]/90 backdrop-blur-xs sticky top-0 z-30">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="focus:outline-none">
            <ReachoutLogo />
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-[#4A4E59] sm:flex">
            <a href="#how-it-works" className="hover:text-[#141619]">
              How it works
            </a>
            <Link to="/discover" className="hover:text-[#141619]">
              Explore startups
            </Link>
            <Link to="/overview" className="hover:text-[#141619]">
              Workspace
            </Link>
          </nav>
          <div className="flex items-center gap-2.5">
            <Link
              to="/overview"
              className="hidden rounded-lg border border-[#DCD9D0] bg-white px-3.5 py-2 text-xs font-medium text-[#2C303A] hover:bg-[#F3F2EE] sm:inline-flex"
            >
              Open dashboard
            </Link>
            <Link
              to="/onboarding"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D6E6E] px-4 py-2 text-xs font-medium text-white hover:bg-[#0A5757]"
            >
              <span>Find my matches</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pt-12 pb-16 sm:px-6 lg:pt-20 lg:pb-24">
        <div className="grid items-center gap-12 lg:grid-cols-[1.05fr_1fr]">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4E6E3] bg-[#F1F8F7] px-3 py-1 text-xs font-medium text-[#0D6E6E]">
              <span>Built for students & early-career builders</span>
            </div>

            <h1 className="mt-5 font-serif text-4xl leading-[1.08] tracking-tight text-[#141619] sm:text-5xl lg:text-[54px]">
              The right opportunity starts with the right conversation.
            </h1>

            <p className="mt-5 max-w-xl text-base leading-relaxed text-[#4A4E59] sm:text-[17px]">
              Discover startups worth reaching out to, find the people behind them, and write a
              thoughtful first email backed by real research.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link
                to="/onboarding"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0D6E6E] px-5 py-3 text-sm font-medium text-white shadow-xs hover:bg-[#0A5757]"
              >
                <span>Find my matches</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 rounded-lg border border-[#DCD9D0] bg-white px-5 py-3 text-sm font-medium text-[#2C303A] hover:bg-[#F3F2EE]"
              >
                Explore how it works
              </a>
            </div>

            <div className="mt-8 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-[#5A5D6A]">
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#0D6E6E]" />
                Curated Indian startups with source links
              </span>
              <span className="inline-flex items-center gap-1.5">
                <CheckCircle2 className="h-3.5 w-3.5 text-[#0D6E6E]" />
                Transparent 5-factor match scoring
              </span>
              <span className="inline-flex items-center gap-1.5">
                <ShieldCheck className="h-3.5 w-3.5 text-[#0D6E6E]" />
                No sign-up wall · Demo safety mode
              </span>
            </div>
          </div>

          {/* Meaningful Product Preview */}
          <div className="rounded-2xl border border-[#DFDDD4] bg-white p-5 shadow-sm sm:p-6">
            <div className="flex items-start justify-between gap-3 border-b border-[#ECEAE2] pb-4">
              <div className="flex items-center gap-3">
                <CompanyMark name="Sarvam AI" />
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-semibold text-[#141619]">Sarvam AI</span>
                    <span className="rounded bg-[#E8F3F1] px-1.5 py-0.5 font-mono text-[11px] font-medium text-[#0D6E6E]">
                      86 / 100 match
                    </span>
                  </div>
                  <p className="text-xs text-[#5A5D6A]">
                    AI & Machine Learning · Bengaluru · Series B
                  </p>
                </div>
              </div>
              <span className="inline-flex items-center gap-1 rounded-md border border-[#C6E0DC] bg-[#F1F8F7] px-2 py-0.5 text-[11px] font-medium text-[#0D6E6E]">
                Verified source
              </span>
            </div>

            <div className="mt-4 space-y-3">
              <div className="rounded-lg border border-[#ECEAE2] bg-[#FAF9F6] p-3">
                <p className="text-[11px] font-semibold uppercase tracking-wide text-[#5A5D6A]">
                  Why this match scored 86%
                </p>
                <p className="mt-1 text-xs leading-relaxed text-[#2C303A]">
                  Your <span className="font-medium text-[#0D6E6E]">Python, PyTorch, and REST API</span> stack aligns with Sarvam AI’s foundational Indic models (<span className="font-medium">Sarvam-2B, Bulbul TTS</span>).
                </p>
              </div>

              <div className="rounded-lg border border-[#E6E4DD] bg-white p-3.5">
                <div className="mb-2 flex items-center justify-between text-[11px] text-[#666A75]">
                  <span>Draft to Dr. Pratyush Kumar (Co-founder)</span>
                  <span className="font-mono">94 words</span>
                </div>
                <p className="text-xs font-medium text-[#141619]">
                  Subject: ML Engineering Intern — Python / PyTorch builder interested in Sarvam AI
                </p>
                <p className="mt-2 whitespace-pre-line text-xs leading-relaxed text-[#373B47]">
                  Hi Pratyush,{'\n\n'}
                  I’ve been studying how Sarvam AI builds Sarvam-2B using Python and PyTorch. I’m Ananya, a B.Tech CSE student at IIIT Hyderabad.{'\n\n'}
                  Recently, I built IndicVoiceBench using PyTorch and FastAPI — benchmarking multilingual speech latency across 5 Indian languages.{'\n\n'}
                  I’d love to explore how I could contribute to Sarvam AI as an ML Engineering Intern. Would you be open to a brief 10-minute chat next week?
                </p>
              </div>

              <div className="flex items-center justify-between pt-1 text-[11px] text-[#666A75]">
                <span className="inline-flex items-center gap-1">
                  <ExternalLink className="h-3 w-3" />
                  Sources: sarvam.ai · github.com/sarvamai
                </span>
                <span className="font-medium text-[#0D6E6E]">Email: Unavailable (transparent)</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-t border-[#E6E4DD] bg-white py-16">
        <div className="mx-auto max-w-6xl px-4 sm:px-6">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#0D6E6E]">
              How Reachout works
            </p>
            <h2 className="mt-2 font-serif text-3xl text-[#141619] sm:text-4xl">
              Research-first outreach, built around your actual work.
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-[#5A5D6A]">
              No invented compliments, no guessed founder emails labelled verified, and no generic blast templates.
            </p>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#C6E0DC] bg-white text-[#0D6E6E]">
                <FileText className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-sm font-semibold text-[#141619]">
                1. Upload resume & review facts
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#5A5D6A]">
                Parse PDF or DOCX resumes locally on our server, inspect every extracted skill and project, and edit anything before saving to your isolated workspace.
              </p>
            </div>

            <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#C6E0DC] bg-white text-[#0D6E6E]">
                <Compass className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-sm font-semibold text-[#141619]">
                2. Discover verified Indian startups
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#5A5D6A]">
                Browse curated Indian startups with source links, founder bios, engineering signals, and a transparent 5-factor match breakdown.
              </p>
            </div>

            <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-6">
              <div className="flex h-9 w-9 items-center justify-center rounded-lg border border-[#C6E0DC] bg-white text-[#0D6E6E]">
                <PenLine className="h-4 w-4" />
              </div>
              <h3 className="mt-4 text-sm font-semibold text-[#141619]">
                3. Compose & track your pipeline
              </h3>
              <p className="mt-2 text-xs leading-relaxed text-[#5A5D6A]">
                Draft concise 80–130 word emails grounded in your real projects, test-send safely to your own inbox, and track follow-ups in one pipeline.
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-6">
            <div>
              <h3 className="text-base font-semibold text-[#141619]">
                Ready to see which startups match your background?
              </h3>
              <p className="mt-1 text-xs text-[#5A5D6A]">
                Start immediately in an anonymous, isolated MongoDB workspace — no account required.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/discover"
                className="rounded-lg border border-[#DCD9D0] bg-white px-4 py-2 text-xs font-medium text-[#2C303A] hover:bg-[#F3F2EE]"
              >
                Browse startups first
              </Link>
              <Link
                to="/onboarding"
                className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D6E6E] px-4 py-2 text-xs font-medium text-white hover:bg-[#0A5757]"
              >
                <span>Start onboarding</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
