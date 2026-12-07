import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, FileText, Compass, PenLine } from 'lucide-react';
import { ReachoutLogo } from '../components/BrandMark.jsx';
import { HeroWorkflowPreview } from '../components/HeroWorkflowPreview.jsx';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#FAF9F6] text-[#141619]">
      {/* Top Navbar */}
      <header className="sticky top-0 z-30 border-b border-[#E6E4DD] bg-[#FAF9F6]/90 backdrop-blur-xs">
        <div className="mx-auto flex h-15 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link to="/" className="focus:outline-none">
            <ReachoutLogo />
          </Link>
          <nav className="hidden items-center gap-7 text-sm text-[#4A4E59] sm:flex">
            <a href="#how-it-works" className="transition-colors hover:text-[#141619]">
              How it works
            </a>
            <Link to="/discover" className="transition-colors hover:text-[#141619]">
              Explore startups
            </Link>
            <Link to="/overview" className="transition-colors hover:text-[#141619]">
              Workspace
            </Link>
          </nav>
          <div className="flex items-center gap-2.5">
            <Link
              to="/overview"
              className="hidden rounded-lg border border-[#DCD9D0] bg-white px-3.5 py-2 text-xs font-medium text-[#2C303A] transition-colors hover:bg-[#F3F2EE] sm:inline-flex"
            >
              Open dashboard
            </Link>
            <Link
              to="/onboarding"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0D6E6E] px-4 py-2 text-xs font-medium text-white transition-colors hover:bg-[#0A5757]"
            >
              <span>Find my matches</span>
              <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="mx-auto max-w-6xl px-4 pt-6 pb-12 sm:px-6 sm:pt-8 sm:pb-14 lg:pt-10 lg:pb-16">
        <div className="grid grid-cols-1 items-center gap-y-7 gap-x-12 lg:grid-cols-[1.02fr_1fr] lg:gap-y-6">
          {/* 1. Headline, Description, CTAs */}
          <div className="lg:col-start-1 lg:row-start-1 lg:self-end">
            <div className="inline-flex items-center gap-2 rounded-full border border-[#D4E6E3] bg-[#F1F8F7] px-3 py-1 text-xs font-medium text-[#0D6E6E]">
              <span>Built for students & early-career builders</span>
            </div>

            <h1 className="mt-4 max-w-[540px] font-serif text-[38px] leading-[1.06] tracking-tight text-[#141619] sm:text-5xl lg:text-[52px]">
              The right opportunity starts with the right conversation.
            </h1>

            <p className="mt-4 max-w-[500px] text-base leading-relaxed text-[#4A4E59] sm:text-[17px]">
              Discover startups worth reaching out to, find the people behind them, and write a
              thoughtful first email backed by real research.
            </p>

            <div className="mt-6 flex flex-wrap items-center gap-3">
              <Link
                to="/onboarding"
                className="inline-flex items-center gap-2 rounded-lg bg-[#0D6E6E] px-5 py-2.5 text-sm font-medium text-white shadow-xs transition-colors hover:bg-[#0A5757]"
              >
                <span>Find my matches</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <a
                href="#how-it-works"
                className="inline-flex items-center gap-2 rounded-lg border border-[#DCD9D0] bg-white px-5 py-2.5 text-sm font-medium text-[#2C303A] transition-colors hover:bg-[#F3F2EE]"
              >
                Explore how it works
              </a>
            </div>
          </div>

          {/* 2. Animated Product Workflow Illustration (appears after CTAs on mobile, right column on desktop) */}
          <div className="lg:col-start-2 lg:row-start-1 lg:row-span-2">
            <HeroWorkflowPreview />
          </div>

          {/* 3. Supporting Benefits (appears below illustration on mobile, below CTAs on desktop) */}
          <div className="flex flex-wrap items-center gap-x-6 gap-y-2.5 border-t border-[#ECEAE2] pt-4 text-xs text-[#5A5D6A] lg:col-start-1 lg:row-start-2 lg:self-start lg:border-t-0 lg:pt-0">
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#0D6E6E]" />
              Curated Indian startups with source links
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#0D6E6E]" />
              Transparent 5-factor match scoring
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CheckCircle2 className="h-3.5 w-3.5 text-[#0D6E6E]" />
              Private workspace with no sign-up wall
            </span>
          </div>
        </div>
      </section>

      {/* How It Works */}
      <section id="how-it-works" className="border-t border-[#E6E4DD] bg-white py-14 sm:py-16">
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
                Parse PDF or DOCX resumes cleanly, inspect every extracted skill and project, and edit anything before saving to your isolated workspace.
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
                Draft concise 80–130 word emails grounded in your real projects, review drafts carefully, and track follow-ups in one pipeline.
              </p>
            </div>
          </div>

          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-6">
            <div>
              <h3 className="text-base font-semibold text-[#141619]">
                Ready to see which startups match your background?
              </h3>
              <p className="mt-1 text-xs text-[#5A5D6A]">
                Start immediately in an anonymous, isolated workspace — no account required.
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
