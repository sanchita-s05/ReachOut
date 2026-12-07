import { useEffect, useState } from 'react';
import { User, Compass, PenLine, Check, ArrowRight } from 'lucide-react';

const STAGES = [
  { id: 0, label: 'Your profile', icon: User },
  { id: 1, label: 'Relevant startup', icon: Compass },
  { id: 2, label: 'First email', icon: PenLine },
];

const STAGE_DURATION_MS = 4200;

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReduced(e.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, []);

  return reduced;
}

export function HeroWorkflowPreview() {
  const reducedMotion = usePrefersReducedMotion();
  const [activeStage, setActiveStage] = useState(0);
  const [paused, setPaused] = useState(false);
  const [scoreDisplay, setScoreDisplay] = useState(84);

  useEffect(() => {
    if (reducedMotion || paused) return undefined;
    const id = window.setInterval(() => {
      setActiveStage((prev) => (prev + 1) % STAGES.length);
    }, STAGE_DURATION_MS);
    return () => window.clearInterval(id);
  }, [reducedMotion, paused]);

  // Smooth count-up when entering Stage 2 (Startup Discovery & Matching)
  useEffect(() => {
    if (reducedMotion) {
      setScoreDisplay(84);
      return undefined;
    }
    if (activeStage !== 1) return undefined;

    let frame;
    const target = 84;
    const start = 58;
    const duration = 650;
    const startTime = window.performance.now();

    const step = (now) => {
      const elapsed = now - startTime;
      const progress = Math.min(1, elapsed / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setScoreDisplay(Math.round(start + (target - start) * eased));
      if (progress < 1) {
        frame = window.requestAnimationFrame(step);
      }
    };

    setScoreDisplay(start);
    frame = window.requestAnimationFrame(step);
    return () => window.cancelAnimationFrame(frame);
  }, [activeStage, reducedMotion]);

  // Clean static 3-stage layout when prefers-reduced-motion is enabled
  if (reducedMotion) {
    return (
      <div
        className="rounded-2xl border border-[#DFDDD4] bg-white p-5 shadow-xs sm:p-6"
        aria-label="Reachout workflow preview"
      >
        <div className="mb-4 flex items-center justify-between border-b border-[#ECEAE2] pb-3 text-xs">
          <span className="font-medium text-[#141619]">Illustrative Workflow Preview</span>
          <span className="text-[11px] text-[#666A75]">Profile → Startup → Draft</span>
        </div>
        <div className="space-y-3 text-xs">
          <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3.5">
            <p className="font-semibold text-[#0D6E6E]">1. Candidate Profile</p>
            <p className="mt-1 text-[#2C303A]">
              Software Engineering Candidate · TypeScript, React, Node.js, PostgreSQL · API Latency Monitor
            </p>
          </div>
          <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3.5">
            <div className="flex items-center justify-between">
              <p className="font-semibold text-[#0D6E6E]">2. Startup Match — AI Startup</p>
              <span className="rounded bg-[#E8F3F1] px-2 py-0.5 font-mono text-[11px] font-medium text-[#0D6E6E]">
                84 / 100 match
              </span>
            </div>
            <p className="mt-1 text-[#2C303A]">
              Skills match across React, Node.js, and PostgreSQL with relevant API tooling work.
            </p>
          </div>
          <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3.5">
            <p className="font-semibold text-[#0D6E6E]">3. Personalized Draft Ready</p>
            <p className="mt-1 text-[#2C303A]">
              Subject: Full Stack Intern — TypeScript & API tooling · Grounded in candidate project context.
            </p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div
      className="rounded-2xl border border-[#DFDDD4] bg-white p-5 shadow-xs sm:p-6"
      onMouseEnter={() => setPaused(true)}
      onMouseLeave={() => setPaused(false)}
      aria-label="Interactive Reachout workflow illustration"
    >
      {/* Stage Stepper */}
      <div className="border-b border-[#ECEAE2] pb-4">
        <div className="flex items-center justify-between gap-1.5">
          {STAGES.map((stage, idx) => {
            const Icon = stage.icon;
            const isActive = activeStage === idx;
            const isDone = activeStage > idx;
            return (
              <button
                key={stage.id}
                type="button"
                onClick={() => setActiveStage(idx)}
                className={`group relative flex flex-1 items-center gap-2 rounded-lg px-2.5 py-2 text-left transition-colors ${
                  isActive
                    ? 'bg-[#EBF4F3] text-[#0D6E6E]'
                    : 'text-[#5A5D6A] hover:bg-[#FAF9F6] hover:text-[#141619]'
                }`}
              >
                <span
                  className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-md border text-[11px] transition-colors ${
                    isActive
                      ? 'border-[#0D6E6E] bg-[#0D6E6E] text-white'
                      : isDone
                        ? 'border-[#C6E0DC] bg-[#F1F8F7] text-[#0D6E6E]'
                        : 'border-[#DCD9D0] bg-white text-[#666A75]'
                  }`}
                >
                  <Icon className="h-3.5 w-3.5" />
                </span>
                <span className="truncate text-[11.5px] font-medium">{stage.label}</span>
              </button>
            );
          })}
        </div>

        {/* Subtle connecting progress track */}
        <div className="mt-2.5 grid grid-cols-3 gap-1.5 px-0.5">
          {STAGES.map((stage, idx) => (
            <div key={stage.id} className="h-[2px] overflow-hidden rounded-full bg-[#ECEAE2]">
              <div
                className={`h-full rounded-full bg-[#0D6E6E] transition-all duration-700 ease-out ${
                  activeStage === idx
                    ? 'w-full opacity-100'
                    : activeStage > idx
                      ? 'w-full opacity-40'
                      : 'w-0 opacity-0'
                }`}
              />
            </div>
          ))}
        </div>
      </div>

      {/* Animated Stage Viewport */}
      <div className="relative mt-4 min-h-[296px] overflow-hidden">
        {/* Stage 1: Candidate Profile */}
        <div
          aria-hidden={activeStage !== 0}
          className={`transition-all duration-500 ease-out ${
            activeStage === 0
              ? 'relative translate-y-0 opacity-100'
              : 'pointer-events-none absolute inset-0 -translate-y-2 opacity-0'
          }`}
        >
          <div className="space-y-3.5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0D6E6E]">
                  Step 1 · Candidate Profile
                </p>
                <h3 className="mt-0.5 text-sm font-semibold text-[#141619]">
                  Software Engineering Candidate
                </h3>
              </div>
              <span className="rounded-md border border-[#E6E4DD] bg-[#FAF9F6] px-2 py-0.5 text-[11px] font-medium text-[#4A4E59]">
                Sample view
              </span>
            </div>

            <div className="rounded-xl border border-[#ECEAE2] bg-[#FAF9F6] p-3.5">
              <p className="text-[11px] font-medium text-[#666A75]">Skills & Stack</p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {['TypeScript', 'React', 'Node.js', 'PostgreSQL', 'REST APIs'].map((skill, i) => (
                  <span
                    key={skill}
                    style={{ transitionDelay: `${i * 55}ms` }}
                    className={`rounded-md border border-[#DCD9D0] bg-white px-2.5 py-1 font-mono text-[11px] text-[#141619] transition-all duration-500 ${
                      activeStage === 0 ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
                    }`}
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            <div className="grid gap-2.5 sm:grid-cols-2">
              <div className="rounded-xl border border-[#ECEAE2] bg-white p-3">
                <p className="text-[11px] font-medium text-[#666A75]">Project Proof</p>
                <p className="mt-1 text-xs font-semibold text-[#141619]">API Latency Monitor</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-[#5A5D6A]">
                  Real-time request tracing built with Node.js and PostgreSQL.
                </p>
              </div>
              <div className="rounded-xl border border-[#ECEAE2] bg-white p-3">
                <p className="text-[11px] font-medium text-[#666A75]">Experience & Target</p>
                <p className="mt-1 text-xs font-semibold text-[#141619]">Backend Engineering Intern</p>
                <p className="mt-0.5 text-[11px] leading-relaxed text-[#5A5D6A]">
                  Seeking Full Stack / Backend Internships in Bengaluru.
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Stage 2: Startup Discovery & Matching */}
        <div
          aria-hidden={activeStage !== 1}
          className={`transition-all duration-500 ease-out ${
            activeStage === 1
              ? 'relative translate-y-0 opacity-100'
              : 'pointer-events-none absolute inset-0 translate-y-2 opacity-0'
          }`}
        >
          <div className="space-y-3.5">
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0D6E6E]">
                  Step 2 · Discovery & Matching
                </p>
                <div className="mt-1 flex items-center gap-2">
                  <span className="flex h-7 w-7 items-center justify-center rounded-md border border-[#C5DFDF] bg-[#E6F1F1] text-[11px] font-semibold text-[#0D6E6E]">
                    AI
                  </span>
                  <div>
                    <h3 className="text-sm font-semibold text-[#141619]">AI Startup</h3>
                    <p className="text-[11px] text-[#5A5D6A]">
                      Developer Tools · Bengaluru · Early Stage
                    </p>
                  </div>
                </div>
              </div>
              <div className="rounded-lg border border-[#C6E0DC] bg-[#F1F8F7] px-2.5 py-1.5 text-right">
                <span className="block text-[10px] font-medium text-[#0D6E6E]">Skills Match</span>
                <span className="font-mono text-base font-semibold tabular-nums text-[#0D6E6E]">
                  {scoreDisplay} / 100
                </span>
              </div>
            </div>

            {/* Skill-to-Requirement Connection Lines */}
            <div className="rounded-xl border border-[#ECEAE2] bg-[#FAF9F6] p-3.5 space-y-2">
              <p className="text-[11px] font-medium text-[#666A75]">
                Candidate-to-Startup Alignment
              </p>
              {[
                { left: 'React & TypeScript', right: 'Product Workspace UI' },
                { left: 'Node.js & REST APIs', right: 'Core API Platform' },
                { left: 'API Latency Monitor', right: 'Developer Tooling Focus' },
              ].map((pair, idx) => (
                <div
                  key={pair.left}
                  style={{ transitionDelay: `${idx * 90}ms` }}
                  className={`flex items-center justify-between gap-2 rounded-lg border border-[#E6E4DD] bg-white px-2.5 py-1.5 text-[11px] transition-all duration-500 ${
                    activeStage === 1 ? 'translate-x-0 opacity-100' : '-translate-x-2 opacity-0'
                  }`}
                >
                  <span className="font-mono font-medium text-[#141619]">{pair.left}</span>
                  <span className="flex flex-1 items-center justify-center gap-1 text-[#0D6E6E]">
                    <span className="h-[1px] flex-1 bg-[#C6E0DC]" />
                    <ArrowRight className="h-3 w-3 shrink-0" />
                  </span>
                  <span className="font-medium text-[#373B47]">{pair.right}</span>
                </div>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 text-[11px] text-[#4A4E59]">
              <span className="inline-flex items-center gap-1">
                <Check className="h-3.5 w-3.5 text-[#0D6E6E]" />
                Public website & engineering signals verified
              </span>
              <span className="inline-flex items-center gap-1">
                <Check className="h-3.5 w-3.5 text-[#0D6E6E]" />
                Location & role matched
              </span>
            </div>
          </div>
        </div>

        {/* Stage 3: Personalized Outreach */}
        <div
          aria-hidden={activeStage !== 2}
          className={`transition-all duration-500 ease-out ${
            activeStage === 2
              ? 'relative translate-y-0 opacity-100'
              : 'pointer-events-none absolute inset-0 translate-y-2 opacity-0'
          }`}
        >
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#0D6E6E]">
                  Step 3 · Personalized Draft
                </p>
                <p className="mt-0.5 text-xs text-[#5A5D6A]">
                  To: Founder · AI Startup
                </p>
              </div>
              <span className="inline-flex items-center gap-1.5 rounded-md border border-[#C6E0DC] bg-[#F1F8F7] px-2.5 py-1 text-[11px] font-medium text-[#0D6E6E]">
                <span className="h-1.5 w-1.5 rounded-full bg-[#0D6E6E]" />
                Draft ready
              </span>
            </div>

            <div className="rounded-xl border border-[#E6E4DD] bg-[#FAF9F6] p-3.5 space-y-2.5">
              <div className="border-b border-[#E6E4DD] pb-2 text-xs">
                <span className="font-medium text-[#666A75]">Subject: </span>
                <span className="font-medium text-[#141619]">
                  Full Stack Intern — TypeScript & API tooling
                </span>
              </div>

              <div className="space-y-2 text-xs leading-relaxed text-[#373B47]">
                <p
                  className={`transition-opacity duration-500 ${
                    activeStage === 2 ? 'opacity-100' : 'opacity-0'
                  }`}
                >
                  Hi [Founder],
                </p>
                <p
                  style={{ transitionDelay: '100ms' }}
                  className={`transition-all duration-500 ${
                    activeStage === 2 ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
                  }`}
                >
                  I’ve been studying how your team is building developer API tooling in TypeScript
                  and Node.js.
                </p>
                <p
                  style={{ transitionDelay: '220ms' }}
                  className={`transition-all duration-500 ${
                    activeStage === 2 ? 'translate-y-0 opacity-100' : 'translate-y-1 opacity-0'
                  }`}
                >
                  Recently, I built an open-source{' '}
                  <span className="rounded bg-[#E8F3F1] px-1 py-0.5 font-medium text-[#0D6E6E]">
                    API Latency Monitor
                  </span>{' '}
                  using Node.js and PostgreSQL, and I’d love to contribute as an engineering intern.
                </p>
              </div>
            </div>

            <div className="flex items-center justify-between text-[11px] text-[#666A75]">
              <span>Grounded in candidate & company context</span>
              <span className="font-mono">~90 words · Editable</span>
            </div>
          </div>
        </div>
      </div>

      {/* Footer Caption */}
      <div className="mt-3 flex items-center justify-between border-t border-[#ECEAE2] pt-3 text-[11px] text-[#666A75]">
        <span>Your profile → Relevant startup → Personalized first email</span>
        <span className="font-mono text-[10px]">
          {paused ? 'Paused' : `0${activeStage + 1} / 03`}
        </span>
      </div>
    </div>
  );
}
