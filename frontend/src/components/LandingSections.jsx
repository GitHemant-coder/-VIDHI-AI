import React, { useEffect, useRef, useState } from 'react';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  RotateCw,
  BookOpen,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  SAMPLE_QUESTIONS,
  IPC_TO_BNS_COMPARISONS,
  AUDIENCE_CARDS,
  RIGHTS_TIPS,
} from '../data/landingContent';

function useRevealOnScroll() {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setVisible(true);
      return;
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.14 }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  return [ref, visible];
}

function AnimatedCounter({ target }) {
  const [count, setCount] = useState(0);
  const [ref, visible] = useRevealOnScroll();

  useEffect(() => {
    if (!visible) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setCount(target);
      return;
    }
    let frame;
    const duration = 900;
    const start = performance.now();
    const tick = (now) => {
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setCount(Math.round(eased * target));
      if (progress < 1) {
        frame = requestAnimationFrame(tick);
      }
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [visible, target]);

  return <span ref={ref}>{count}</span>;
}

export const LandingSections = ({
  onOpenAskVidhi,
  onOpenBnsExplorer,
  onOpenBnssExplorer,
  onOpenBsaExplorer,
  onOpenCompare,
  onOpenCaseAnalyzer,
  onOpenActionChecklists,
  onOpenCaseLibrary,
  onOpenLegalSources,
  onOpenAbout,
}) => {
  const [selectedSampleId, setSelectedSampleId] = useState(SAMPLE_QUESTIONS[0].id);
  const [flippedCards, setFlippedCards] = useState({});
  const stripRef = useRef(null);

  const [stepsRef, stepsVisible] = useRevealOnScroll();
  const [tryRef, tryVisible] = useRevealOnScroll();
  const [compareRef, compareVisible] = useRevealOnScroll();
  const [counterRef, counterVisible] = useRevealOnScroll();
  const [audienceRef, audienceVisible] = useRevealOnScroll();
  const [rightsRef, rightsVisible] = useRevealOnScroll();

  const activeSample = SAMPLE_QUESTIONS.find((q) => q.id === selectedSampleId) || SAMPLE_QUESTIONS[0];

  const handleAudienceClick = (target) => {
    if (target === 'compare') onOpenCompare?.();
    else if (target === 'checklists') onOpenActionChecklists?.();
    else if (target === 'analyzer') onOpenCaseAnalyzer?.();
    else onOpenAskVidhi?.();
  };

  const scrollStrip = (dir) => {
    if (!stripRef.current) return;
    stripRef.current.scrollBy({ left: dir * 320, behavior: 'smooth' });
  };

  return (
    <div style={{ zIndex: 'var(--z-content)' }} className="relative w-full">
      {/* b) How Vidhi answers you */}
      <section
        ref={stepsRef}
        className={`py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto reveal-section ${stepsVisible ? 'is-visible' : ''}`}
      >
        <div className="max-w-2xl mb-12">
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--accent)] font-semibold mb-2">
            Simple Three-Step Process
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--text-heading)]">
            How Vidhi answers you
          </h2>
        </div>

        <div className="relative grid grid-cols-1 md:grid-cols-3 gap-6 lg:gap-8">
          {/* Connecting line on desktop */}
          <div
            aria-hidden="true"
            className={`hidden md:block absolute top-11 left-[16%] right-[16%] h-0.5 bg-[var(--primary)]/25 transition-transform duration-700 origin-left ${
              stepsVisible ? 'scale-x-100' : 'scale-x-0'
            }`}
          />

          {[
            {
              num: '01',
              title: 'Ask in your language',
              desc: 'Type your question in plain English, Hindi, or Marathi—no legal terms needed.',
              svg: (
                <svg viewBox="0 0 36 36" className="w-8 h-8 text-[var(--primary)]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M6 8h24v16H14l-6 5V8z" strokeLinejoin="round" />
                  <path d="M12 14h12M12 18h8" strokeLinecap="round" />
                </svg>
              ),
            },
            {
              num: '02',
              title: 'Vidhi finds the exact section',
              desc: 'Our search matches your situation against indexed BNS, BNSS, and BSA provisions.',
              svg: (
                <svg viewBox="0 0 36 36" className="w-8 h-8 text-[var(--primary)]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <circle cx="16" cy="16" r="9" />
                  <path d="M23 23l7 7" strokeLinecap="round" />
                  <path d="M13 16h6M16 13v6" strokeLinecap="round" />
                </svg>
              ),
            },
            {
              num: '03',
              title: 'Plain explanation + source',
              desc: 'Read a clear summary and jump directly to the official section text in one click.',
              svg: (
                <svg viewBox="0 0 36 36" className="w-8 h-8 text-[var(--primary)]" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
                  <path d="M8 6h14l6 6v18H8V6z" strokeLinejoin="round" />
                  <path d="M22 6v6h6M13 18l3 3 7-7" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              ),
            },
          ].map((step) => (
            <div
              key={step.num}
              className="relative bg-[var(--bg-soft)]/70 border border-[var(--border)] rounded-2xl p-6 transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-2xl bg-[var(--bg)] border border-[var(--border)] flex items-center justify-center shadow-sm">
                  {step.svg}
                </div>
                <span className="font-serif text-3xl font-bold text-[var(--primary)]/35">
                  {step.num}
                </span>
              </div>
              <h3 className="font-serif text-xl font-bold text-[var(--text-heading)] mb-2">
                {step.title}
              </h3>
              <p className="text-base text-[var(--ink-muted)] leading-relaxed">
                {step.desc}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* c) Interactive section: Try a real question (Static preview, zero API calls) */}
      <section
        ref={tryRef}
        className={`py-14 sm:py-16 px-4 sm:px-6 lg:px-8 bg-[var(--bg-soft)]/60 border-y border-[var(--border)] reveal-section ${tryVisible ? 'is-visible' : ''}`}
      >
        <div className="max-w-5xl mx-auto">
          <div className="mb-8">
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--accent)] font-semibold mb-2">
              Instant Preview
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--text-heading)]">
              Try a real question
            </h2>
          </div>

          <div className="bg-[var(--bg)] border border-[var(--border)] rounded-2xl p-5 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-wrap gap-2.5" role="tablist" aria-label="Sample legal questions">
              {SAMPLE_QUESTIONS.map((item) => {
                const isSelected = item.id === activeSample.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedSampleId(item.id)}
                    className={`min-h-[44px] px-4 py-2 rounded-full text-sm font-medium transition-all duration-150 border ${
                      isSelected
                        ? 'bg-[var(--primary)] text-[var(--primary-ink)] border-[var(--primary)] shadow-sm'
                        : 'bg-[var(--bg-soft)]/70 text-[var(--ink)] border-[var(--border)] hover:border-[var(--primary)]'
                    }`}
                  >
                    {item.question}
                  </button>
                );
              })}
            </div>

            <div className="p-5 rounded-2xl bg-[var(--bg-soft)]/50 border border-[var(--border)] space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-mono font-semibold px-2.5 py-1 rounded-full bg-[var(--primary)]/12 text-[var(--primary)]">
                  {activeSample.sectionRef}
                </span>
                <span className="text-xs text-[var(--ink-muted)] font-medium">
                  Sample answer. Ask Vidhi for a verified answer.
                </span>
              </div>
              <p className="text-base sm:text-lg text-[var(--ink)] leading-relaxed">
                {activeSample.sampleAnswer}
              </p>
              <div className="pt-2 flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={() => onOpenAskVidhi?.()}
                  className="min-h-[44px] px-5 py-2.5 rounded-full bg-[var(--primary)] hover:opacity-95 text-[var(--primary-ink)] text-sm font-semibold inline-flex items-center gap-2 transition-transform duration-150 hover:-translate-y-0.5"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Ask this in Vidhi</span>
                </button>
                <button
                  type="button"
                  onClick={() =>
                    activeSample.act === 'BNSS'
                      ? onOpenBnssExplorer?.(activeSample.sectionNumber)
                      : onOpenBnsExplorer?.(activeSample.sectionNumber)
                  }
                  className="min-h-[44px] px-5 py-2.5 rounded-full border border-[var(--border-strong)] text-[var(--ink)] hover:border-[var(--primary)] hover:text-[var(--primary)] text-sm font-medium inline-flex items-center gap-1.5"
                >
                  <span>Read {activeSample.sectionRef}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* d) Old law to new law: IPC -> BNS Flip Cards */}
      <section
        ref={compareRef}
        className={`py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto reveal-section ${compareVisible ? 'is-visible' : ''}`}
      >
        <div className="flex flex-wrap items-end justify-between gap-4 mb-10">
          <div>
            <p className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--accent)] font-semibold mb-2">
              IPC 1860 to BNS 2023
            </p>
            <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--text-heading)]">
              Old law to new law
            </h2>
          </div>
          <p className="text-xs font-medium text-[var(--ink-muted)] px-3 py-1.5 rounded-full bg-[var(--bg-soft)] border border-[var(--border)]">
            Sample comparison. Verify with the official text.
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {IPC_TO_BNS_COMPARISONS.map((card) => {
            const isFlipped = !!flippedCards[card.ipcCode];
            return (
              <div
                key={card.ipcCode}
                className={`flip-card h-64 cursor-pointer ${isFlipped ? 'is-flipped' : ''}`}
                onClick={() =>
                  setFlippedCards((prev) => ({ ...prev, [card.ipcCode]: !prev[card.ipcCode] }))
                }
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    setFlippedCards((prev) => ({ ...prev, [card.ipcCode]: !prev[card.ipcCode] }));
                  }
                }}
                tabIndex={0}
                role="button"
                aria-pressed={isFlipped}
                aria-label={`${card.ipcCode} to ${card.bnsCode}. Press Enter to flip.`}
              >
                <div className="flip-card-inner relative w-full h-full">
                  {/* Front: Old IPC */}
                  <div className="flip-card-face absolute inset-0 rounded-2xl bg-[var(--bg-soft)] border border-[var(--border)] p-5 flex flex-col justify-between shadow-sm hover:-translate-y-1 transition-transform duration-200">
                    <div>
                      <span className="text-xs font-mono uppercase tracking-wider text-[var(--ink-muted)]">
                        Former IPC Provision
                      </span>
                      <h3 className="font-serif text-2xl font-bold text-[var(--text-heading)] mt-2">
                        {card.ipcCode}
                      </h3>
                      <p className="text-sm text-[var(--ink-muted)] mt-2 leading-relaxed">
                        {card.ipcTitle}
                      </p>
                    </div>
                    <div className="flex items-center justify-between text-xs font-semibold text-[var(--primary)]">
                      <span>Tap or press Enter to flip</span>
                      <RotateCw className="w-4 h-4" />
                    </div>
                  </div>

                  {/* Back: New BNS */}
                  <div className="flip-card-face flip-card-back absolute inset-0 rounded-2xl bg-[var(--primary)] text-[var(--primary-ink)] p-5 flex flex-col justify-between shadow-md">
                    <div>
                      <span className="text-xs font-mono uppercase tracking-wider opacity-85">
                        New BNS 2023
                      </span>
                      <h3 className="font-serif text-2xl font-bold mt-1">
                        {card.bnsCode}
                      </h3>
                      <p className="text-xs font-semibold opacity-95 mt-0.5">{card.bnsTitle}</p>
                      <p className="text-xs opacity-90 mt-2 leading-relaxed">{card.note}</p>
                    </div>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        onOpenBnsExplorer?.(card.bnsSectionNumber);
                      }}
                      className="min-h-[36px] text-xs font-semibold underline underline-offset-4 text-left"
                    >
                      Open {card.bnsCode} →
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* e) Counter Strip */}
      <section
        ref={counterRef}
        className={`py-12 px-4 sm:px-6 lg:px-8 bg-[var(--primary)] text-[var(--primary-ink)] reveal-section ${counterVisible ? 'is-visible' : ''}`}
      >
        <div className="max-w-5xl mx-auto grid grid-cols-1 sm:grid-cols-3 gap-8 text-center">
          <button
            type="button"
            onClick={() => onOpenBnsExplorer?.(null)}
            className="min-h-[44px] p-3 rounded-2xl hover:bg-white/10 transition-colors"
          >
            <div className="font-serif text-4xl sm:text-5xl font-bold">
              <AnimatedCounter target={358} />
            </div>
            <div className="text-sm font-medium opacity-90 mt-1">BNS Sections Indexed</div>
          </button>

          <button
            type="button"
            onClick={() => onOpenBnssExplorer?.(null)}
            className="min-h-[44px] p-3 rounded-2xl hover:bg-white/10 transition-colors"
          >
            <div className="font-serif text-4xl sm:text-5xl font-bold">
              <AnimatedCounter target={531} />
            </div>
            <div className="text-sm font-medium opacity-90 mt-1">BNSS Sections Indexed</div>
          </button>

          <button
            type="button"
            onClick={() => onOpenBsaExplorer?.(null)}
            className="min-h-[44px] p-3 rounded-2xl hover:bg-white/10 transition-colors"
          >
            <div className="font-serif text-4xl sm:text-5xl font-bold">
              <AnimatedCounter target={170} />
            </div>
            <div className="text-sm font-medium opacity-90 mt-1">BSA Sections Indexed</div>
          </button>
        </div>
      </section>

      {/* f) Built for everyone */}
      <section
        ref={audienceRef}
        className={`py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto reveal-section ${audienceVisible ? 'is-visible' : ''}`}
      >
        <div className="max-w-2xl mb-10">
          <p className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--accent)] font-semibold mb-2">
            Accessible Legal Clarity
          </p>
          <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--text-heading)]">
            Built for everyone
          </h2>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
          {AUDIENCE_CARDS.map((card) => (
            <div
              key={card.id}
              className="rounded-2xl bg-[var(--bg-soft)]/75 border border-[var(--border)] p-6 flex flex-col justify-between transition-all duration-200 hover:-translate-y-1 hover:shadow-lg"
            >
              <div>
                <h3 className="font-serif text-2xl font-bold text-[var(--text-heading)] mb-2.5">
                  {card.title}
                </h3>
                <p className="text-base text-[var(--ink-muted)] leading-relaxed mb-6">
                  {card.benefit}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleAudienceClick(card.target)}
                className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--primary)] hover:underline underline-offset-4 text-left"
              >
                <span>{card.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* g) Know your rights in 60 seconds */}
      <section
        ref={rightsRef}
        className={`py-14 sm:py-16 px-4 sm:px-6 lg:px-8 bg-[var(--bg-soft)]/60 border-t border-[var(--border)] reveal-section ${rightsVisible ? 'is-visible' : ''}`}
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap items-end justify-between gap-4 mb-8">
            <div>
              <p className="text-xs font-mono uppercase tracking-[0.16em] text-[var(--accent)] font-semibold mb-2">
                General Information
              </p>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-[var(--text-heading)]">
                Know your rights in 60 seconds
              </h2>
            </div>

            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => scrollStrip(-1)}
                aria-label="Scroll rights tips left"
                className="min-w-[44px] min-h-[44px] rounded-full bg-[var(--bg)] border border-[var(--border-strong)] flex items-center justify-center text-[var(--ink)] hover:text-[var(--primary)]"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollStrip(1)}
                aria-label="Scroll rights tips right"
                className="min-w-[44px] min-h-[44px] rounded-full bg-[var(--bg)] border border-[var(--border-strong)] flex items-center justify-center text-[var(--ink)] hover:text-[var(--primary)]"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <div
            ref={stripRef}
            className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4"
          >
            {RIGHTS_TIPS.map((tip) => (
              <article
                key={tip.id}
                className="snap-start shrink-0 w-72 sm:w-80 rounded-2xl bg-[var(--bg)] border border-[var(--border)] p-6 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="text-xs font-mono font-semibold px-2.5 py-0.5 rounded-full bg-[var(--primary)]/12 text-[var(--primary)]">
                      {tip.ref}
                    </span>
                    <span className="text-xs text-[var(--ink-muted)]">{tip.tag}</span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-[var(--text-heading)] mb-2">
                    {tip.title}
                  </h3>
                  <p className="text-sm text-[var(--ink-muted)] leading-relaxed">
                    {tip.body}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[var(--border)] flex items-center gap-1.5 text-xs text-[var(--primary)] font-medium">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>Verified statutory reference</span>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* h) Footer Band */}
      <footer className="py-12 px-4 sm:px-6 lg:px-8 bg-[var(--bg)] border-t border-[var(--border)] pb-[max(2.5rem,env(safe-area-inset-bottom))]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-6 space-y-3">
            <div className="flex items-center gap-2">
              <BookOpen className="w-5 h-5 text-[var(--primary)]" />
              <span className="font-serif text-xl font-bold text-[var(--text-heading)]">
                VIDHI · Indian Legal Assistant
              </span>
            </div>
            <p className="text-sm text-[var(--ink-muted)] max-w-xl leading-relaxed">
              Vidhi provides general legal information, not legal advice. For your specific situation, consult a qualified lawyer.
            </p>
            <p className="text-xs text-[var(--ink-muted)]">
              Languages supported: English · हिन्दी · मराठी
            </p>
          </div>

          <div className="md:col-span-3 space-y-2">
            <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-[var(--ink-muted)]">
              Statutory Codes
            </h3>
            <ul className="space-y-1 text-sm">
              <li>
                <button type="button" onClick={() => onOpenBnsExplorer?.(null)} className="min-h-[36px] text-[var(--ink)] hover:text-[var(--primary)]">
                  BNS Explorer (358)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenBnssExplorer?.(null)} className="min-h-[36px] text-[var(--ink)] hover:text-[var(--primary)]">
                  BNSS Explorer (531)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenBsaExplorer?.(null)} className="min-h-[36px] text-[var(--ink)] hover:text-[var(--primary)]">
                  BSA Explorer (170)
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenCompare?.()} className="min-h-[36px] text-[var(--ink)] hover:text-[var(--primary)]">
                  Compare Sections
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2">
            <h3 className="text-xs font-mono uppercase tracking-wider font-semibold text-[var(--ink-muted)]">
              Tools &amp; Resources
            </h3>
            <ul className="space-y-1 text-sm">
              <li>
                <button type="button" onClick={() => onOpenActionChecklists?.()} className="min-h-[36px] text-[var(--accent)] font-semibold hover:underline">
                  SOS: What Should I Do Now?
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenCaseLibrary?.()} className="min-h-[36px] text-[var(--ink)] hover:text-[var(--primary)]">
                  Case Library
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenLegalSources?.()} className="min-h-[36px] text-[var(--ink)] hover:text-[var(--primary)]">
                  Legal Sources
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenAbout?.()} className="min-h-[36px] text-[var(--ink)] hover:text-[var(--primary)]">
                  About VIDHI
                </button>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
};
