import React, { useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import {
  ArrowRight,
  ChevronLeft,
  ChevronRight,
  BookOpen,
  ShieldCheck,
  Sparkles,
} from 'lucide-react';
import {
  SAMPLE_QUESTIONS_BY_LANG,
  IPC_TO_BNS_COMPARISONS_BY_LANG,
  AUDIENCE_CARDS_BY_LANG,
  RIGHTS_TIPS_BY_LANG,
} from '../data/landingContent';

function useRevealOnScroll(threshold = 0.05) {
  const ref = useRef(null);
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    if (
      typeof IntersectionObserver === 'undefined' ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setVisible(true);
      return;
    }

    document.documentElement.classList.add('js-reveal');

    const rect = el.getBoundingClientRect();
    if (rect.top < window.innerHeight && rect.bottom > 0) {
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
      { threshold, rootMargin: '0px 0px -40px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, [threshold]);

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

function SectionHeader({ number, label, title, showSquiggle = false }) {
  const [headerRef, headerVisible] = useRevealOnScroll(0.2);
  const words = String(title).split(' ');

  return (
    <div ref={headerRef} className={`relative mb-10 ${headerVisible ? 'is-visible' : ''}`}>
      {showSquiggle && (
        <svg
          aria-hidden="true"
          viewBox="0 0 140 28"
          className="pointer-events-none absolute -top-6 -left-2 w-28 h-6 opacity-90 z-0"
          fill="none"
        >
          <path
            d="M4,18 Q18,4 32,16 T60,14 T88,16 T116,12 T136,16"
            stroke="var(--accent-yellow)"
            strokeWidth="5"
            strokeLinecap="round"
          />
        </svg>
      )}
      <div className="relative z-10 flex items-center gap-3 mb-3">
        <span className="w-2.5 h-2.5 rounded-full border-2 border-[var(--accent-clay)] bg-[var(--canvas)] shrink-0" aria-hidden="true" />
        <span className="text-[13px] font-mono font-semibold uppercase tracking-[0.08em] text-[var(--text-muted)] tabular-nums">
          § {number} · {label}
        </span>
        <span className="flex-1 h-px bg-[var(--border-ink)] gold-rule-draw" aria-hidden="true" />
      </div>
      <h2 className="relative z-10 font-serif text-3xl sm:text-4xl font-bold tracking-[-0.02em] text-[var(--text)]">
        {words.map((word, idx) => (
          <span key={`${word}-${idx}`} className="relative inline-block overflow-visible align-bottom mr-[0.26em]">
            <span className="inline-block overflow-hidden align-bottom">
              <span
                className="heading-word inline-block"
                style={{ transitionDelay: `${idx * 50}ms` }}
              >
                {word}
              </span>
            </span>
            {idx === 0 && (
              <svg
                aria-hidden="true"
                viewBox="0 0 100 10"
                preserveAspectRatio="none"
                className="pointer-events-none absolute left-0 -bottom-1.5 w-full h-2.5"
              >
                <path
                  d="M2,7 Q30,2 60,6 T98,5"
                  fill="none"
                  stroke="var(--accent-clay)"
                  strokeWidth="3"
                  strokeLinecap="round"
                />
              </svg>
            )}
          </span>
        ))}
      </h2>
    </div>
  );
}

const RIGHT_SVGS = [
  // Scale
  <svg key="scale" viewBox="0 0 36 36" className="w-7 h-7 text-[var(--ink)]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M18 5v26M11 31h14M7 11h22" strokeLinecap="round" />
    <path d="M7 11l-3.5 8a3.5 3.5 0 007 0L7 11zM29 11l-3.5 8a3.5 3.5 0 007 0L29 11z" strokeLinejoin="round" />
  </svg>,
  // Door
  <svg key="door" viewBox="0 0 36 36" className="w-7 h-7 text-[var(--ink)]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M9 31V7a2 2 0 012-2h14a2 2 0 012 2v24M6 31h24" strokeLinecap="round" />
    <circle cx="22" cy="18" r="1.5" fill="currentColor" />
  </svg>,
  // Phone
  <svg key="phone" viewBox="0 0 36 36" className="w-7 h-7 text-[var(--ink)]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <rect x="10" y="4" width="16" height="28" rx="3" />
    <path d="M15 27h6" strokeLinecap="round" />
  </svg>,
  // Document
  <svg key="doc" viewBox="0 0 36 36" className="w-7 h-7 text-[var(--ink)]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M8 5h14l6 6v20H8V5z" strokeLinejoin="round" />
    <path d="M22 5v6h6M13 17h10M13 22h7" strokeLinecap="round" />
  </svg>,
  // Shield
  <svg key="shield" viewBox="0 0 36 36" className="w-7 h-7 text-[var(--ink)]" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <path d="M18 4l11 4.5v8.5c0 7.5-4.7 12.6-11 15-6.3-2.4-11-7.5-11-15V8.5L18 4z" strokeLinejoin="round" />
    <path d="M13.5 18l3 3 6-6" strokeLinecap="round" strokeLinejoin="round" />
  </svg>,
];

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
  const { t, i18n } = useTranslation();
  const lang = ['en', 'hi', 'mr'].includes(i18n.language) ? i18n.language : 'en';
  const sampleQuestions = SAMPLE_QUESTIONS_BY_LANG[lang] || SAMPLE_QUESTIONS_BY_LANG.en;
  const comparisons = IPC_TO_BNS_COMPARISONS_BY_LANG[lang] || IPC_TO_BNS_COMPARISONS_BY_LANG.en;
  const audienceCards = AUDIENCE_CARDS_BY_LANG[lang] || AUDIENCE_CARDS_BY_LANG.en;
  const rightsTips = RIGHTS_TIPS_BY_LANG[lang] || RIGHTS_TIPS_BY_LANG.en;
  const rawSteps = t('landing.steps', { returnObjects: true });
  const landingSteps = Array.isArray(rawSteps) ? rawSteps : [];

  const [selectedSampleId, setSelectedSampleId] = useState(sampleQuestions[0].id);
  const [typedLength, setTypedLength] = useState(0);
  const [timelineProgress, setTimelineProgress] = useState(0);
  const [stripProgress, setStripProgress] = useState(0);

  const timelineSectionRef = useRef(null);
  const stripRef = useRef(null);

  const [tryRef, tryVisible] = useRevealOnScroll();
  const [compareRef, compareVisible] = useRevealOnScroll();
  const [counterRef, counterVisible] = useRevealOnScroll();
  const [audienceRef, audienceVisible] = useRevealOnScroll();
  const [rightsRef, rightsVisible] = useRevealOnScroll();

  const activeSample = sampleQuestions.find((q) => q.id === selectedSampleId) || sampleQuestions[0];

  // Scroll-driven timeline progress for "How Vidhi answers"
  useEffect(() => {
    const updateTimeline = () => {
      const el = timelineSectionRef.current;
      if (!el) return;
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
        setTimelineProgress(1);
        return;
      }
      const rect = el.getBoundingClientRect();
      const total = Math.max(1, rect.height - window.innerHeight * 0.45);
      const passed = Math.min(total, Math.max(0, window.innerHeight * 0.55 - rect.top));
      setTimelineProgress(passed / total);
    };
    updateTimeline();
    window.addEventListener('scroll', updateTimeline, { passive: true });
    return () => window.removeEventListener('scroll', updateTimeline);
  }, []);

  // Typewriter effect (~30ms/char, skip on click or reduced motion)
  useEffect(() => {
    const fullLen = activeSample.sampleAnswer.length;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
      setTypedLength(fullLen);
      return;
    }
    setTypedLength(0);
    const id = setInterval(() => {
      setTypedLength((prev) => {
        if (prev >= fullLen) {
          clearInterval(id);
          return fullLen;
        }
        return prev + 1;
      });
    }, 30);
    return () => clearInterval(id);
  }, [activeSample]);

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

  const handleStripScroll = () => {
    const el = stripRef.current;
    if (!el) return;
    const max = Math.max(1, el.scrollWidth - el.clientWidth);
    setStripProgress((el.scrollLeft / max) * 100);
  };

  const activeStepCount = timelineProgress > 0.7 ? 3 : timelineProgress > 0.35 ? 2 : 1;

  return (
    <div style={{ zIndex: 'var(--z-content)' }} className="relative w-full">
      {/* a) How Vidhi answers: Pinned scroll-driven timeline */}
      <section
        ref={timelineSectionRef}
        className="py-16 sm:py-24 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto border-t border-[var(--rule)]"
      >
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-start">
          <div className="lg:col-span-5 lg:sticky lg:top-28">
            <SectionHeader number="01" label={t('landing.sec01Label')} title={t('landing.sec01Title')} showSquiggle />
            <p className="text-base sm:text-[17px] text-[var(--ink-2)] leading-relaxed">
              {t('landing.sec01Desc')}
            </p>
          </div>

          <div className="lg:col-span-7 relative pl-8 sm:pl-10 space-y-8">
            {/* Vertical base hairline & filling Antique Gold line */}
            <div aria-hidden="true" className="absolute left-3 top-2 bottom-2 w-0.5 bg-[var(--rule)]" />
            <div
              aria-hidden="true"
              style={{ transform: `scaleY(${Math.min(1, Math.max(0.15, timelineProgress))})` }}
              className="absolute left-3 top-2 bottom-2 w-0.5 bg-[var(--primary)] origin-top transition-transform duration-150"
            />

            {landingSteps.map((step, idx) => {
              const lit = idx + 1 <= activeStepCount;
              return (
                <div
                  key={step.num}
                  className={`relative printed-card p-5 sm:p-6 transition-opacity duration-300 ${
                    lit ? 'opacity-100' : 'opacity-65'
                  }`}
                >
                  <span
                    aria-hidden="true"
                    className={`absolute -left-[2.15rem] sm:-left-[2.65rem] top-6 w-4 h-4 rounded-full border-2 transition-colors duration-200 ${
                      lit
                        ? 'bg-[var(--vermilion)] border-[var(--ink)]'
                        : 'bg-[var(--paper)] border-[var(--ink-2)]'
                    }`}
                  />
                  <span className="text-[13px] font-mono font-bold text-[var(--vermilion)] tabular-nums">
                    {t('landing.stepPrefix')} {step.num}
                  </span>
                  <h3 className="font-serif text-xl sm:text-2xl font-bold text-[var(--ink)] mt-1 mb-2">
                    {step.title}
                  </h3>
                  <p className="text-base text-[var(--ink-2)] leading-relaxed">{step.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* b) Try a real question: Split card with typewriter effect */}
      <section
        ref={tryRef}
        className={`py-16 sm:py-20 px-4 sm:px-6 lg:px-8 bg-[var(--paper-2)] border-y border-[var(--rule)] reveal-section ${tryVisible ? 'is-visible' : ''}`}
      >
        <div className="max-w-6xl mx-auto">
          <SectionHeader number="02" label={t('landing.sec02Label')} title={t('landing.sec02Title')} />

          <div className="printed-card p-5 sm:p-8 grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
            {/* Left: 3 question chips */}
            <div className="lg:col-span-5 flex flex-col gap-3" role="tablist" aria-label="Sample legal questions">
              {sampleQuestions.map((item) => {
                const isSelected = item.id === activeSample.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => setSelectedSampleId(item.id)}
                    className={`min-h-[48px] px-4 py-3 rounded-lg text-left text-base font-medium border transition-colors duration-150 ${
                      isSelected
                        ? 'bg-[var(--ink)] text-[var(--paper)] border-[var(--ink)]'
                        : 'bg-[var(--paper)] text-[var(--ink)] border-[var(--rule)] hover:border-[var(--vermilion)]'
                    }`}
                  >
                    {item.question}
                  </button>
                );
              })}
            </div>

            {/* Right: Typewriter preview (click to skip) */}
            <div
              onClick={() => setTypedLength(activeSample.sampleAnswer.length)}
              className="lg:col-span-7 p-5 sm:p-6 rounded-lg bg-[var(--paper-2)] border border-[var(--rule)] flex flex-col justify-between cursor-pointer"
              title={t('landing.clickReveal')}
            >
              <div className="space-y-3">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="text-[13px] font-mono font-bold px-2.5 py-0.5 rounded border border-[var(--peacock)] text-[var(--peacock)]">
                    {activeSample.sectionRef}
                  </span>
                  <span className="text-[13px] text-[var(--ink-2)] font-medium">
                    {t('landing.sampleBadgeNote')}
                  </span>
                </div>
                <p className="text-base sm:text-[17px] text-[var(--ink)] leading-relaxed min-h-[4.5rem]">
                  {activeSample.sampleAnswer.slice(0, typedLength)}
                  {typedLength < activeSample.sampleAnswer.length && (
                    <span className="inline-block w-0.5 h-4 bg-[var(--vermilion)] ml-0.5 align-middle" aria-hidden="true" />
                  )}
                </p>
              </div>

              <div className="pt-4 mt-4 border-t border-[var(--rule)] flex flex-wrap gap-3">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onOpenAskVidhi?.();
                  }}
                  className="min-h-[44px] px-5 py-2.5 rounded-full bg-[var(--ink)] hover:bg-[var(--vermilion)] text-[var(--paper)] text-sm font-semibold inline-flex items-center gap-2 transition-colors duration-150"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>{t('landing.askThisInVidhi')}</span>
                </button>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    activeSample.act === 'BNSS'
                      ? onOpenBnssExplorer?.(activeSample.sectionNumber)
                      : onOpenBnsExplorer?.(activeSample.sectionNumber);
                  }}
                  className="min-h-[44px] px-5 py-2.5 rounded-full bg-[var(--paper)] border border-[var(--ink)] text-[var(--ink)] hover:text-[var(--vermilion)] text-sm font-medium inline-flex items-center gap-1.5"
                >
                  <span>{t('landing.readPrefix')} {activeSample.sectionRef}</span>
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* c) Old law to new law: Ledger table (desktop) / Stacked cards (mobile) */}
      <section
        ref={compareRef}
        className={`py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto reveal-section ${compareVisible ? 'is-visible' : ''}`}
      >
        <div className="flex flex-wrap items-end justify-between gap-4">
          <SectionHeader number="03" label={t('landing.sec03Label')} title={t('landing.sec03Title')} />
          <p className="text-[13px] font-medium text-[var(--ink-2)] mb-10">
            {t('landing.sampleComparisonNote')}
          </p>
        </div>

        {/* Desktop Ledger Table (md+) */}
        <div className="hidden md:block printed-card overflow-hidden">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-[var(--ink)] bg-[var(--paper-2)] text-[13px] font-mono uppercase tracking-[0.06em] text-[var(--ink)]">
                <th className="py-3.5 px-5">{t('landing.tableFormerIpc')}</th>
                <th className="py-3.5 px-5">{t('landing.tableNewBns')}</th>
                <th className="py-3.5 px-5">{t('landing.tableSummary')}</th>
                <th className="py-3.5 px-5 text-right">{t('landing.tableAction')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--rule)]">
              {comparisons.map((row) => (
                <tr
                  key={row.ipcCode}
                  className="group transition-colors duration-150 hover:bg-[var(--paper-2)]/70 border-l-4 border-l-transparent hover:border-l-[var(--vermilion)]"
                >
                  <td className="py-4 px-5 font-mono text-sm font-semibold text-[var(--ink-2)] tabular-nums">
                    {row.ipcCode}
                  </td>
                  <td className="py-4 px-5 font-mono text-sm font-bold text-[var(--ink)] tabular-nums">
                    {row.bnsCode} — <span className="font-sans font-semibold">{row.bnsTitle}</span>
                  </td>
                  <td className="py-4 px-5 text-sm text-[var(--ink-2)]">{row.note}</td>
                  <td className="py-4 px-5 text-right">
                    <button
                      type="button"
                      onClick={() => onOpenBnsExplorer?.(row.bnsSectionNumber)}
                      className="min-h-[44px] px-3 text-sm font-semibold text-[var(--peacock)] hover:text-[var(--vermilion)] underline underline-offset-4"
                    >
                      {t('landing.openArrow')}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Mobile Stacked Ledger Cards (< md) */}
        <div className="md:hidden space-y-4">
          {comparisons.map((row) => (
            <div key={row.ipcCode} className="printed-card p-4 space-y-2 border-l-4 border-l-[var(--vermilion)]">
              <div className="font-mono text-[13px] text-[var(--ink-2)] tabular-nums">
                {row.ipcCode} ({row.ipcTitle})
              </div>
              <div className="font-mono text-base font-bold text-[var(--ink)] tabular-nums">
                → {row.bnsCode}: {row.bnsTitle}
              </div>
              <p className="text-sm text-[var(--ink-2)]">{row.note}</p>
              <button
                type="button"
                onClick={() => onOpenBnsExplorer?.(row.bnsSectionNumber)}
                className="min-h-[44px] inline-flex items-center text-sm font-semibold text-[var(--peacock)] underline underline-offset-4"
              >
                {t('common.open')} {row.bnsCode} →
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* d) Counter strip: 2 cols + 3rd centered on mobile, hairline rules */}
      <section
        ref={counterRef}
        className={`py-12 px-4 sm:px-6 lg:px-8 bg-[var(--paper-2)] border-y border-[var(--rule)] reveal-section ${counterVisible ? 'is-visible' : ''}`}
      >
        <div className="max-w-5xl mx-auto grid grid-cols-2 sm:grid-cols-3 divide-y sm:divide-y-0 sm:divide-x divide-[var(--rule)] text-center">
          <button
            type="button"
            onClick={() => onOpenBnsExplorer?.(null)}
            className="min-h-[44px] p-4 hover:text-[var(--vermilion)] transition-colors"
          >
            <div className="font-serif text-4xl sm:text-5xl font-bold text-[var(--ink)] tabular-nums">
              <AnimatedCounter target={358} />
            </div>
            <div className="text-[13px] font-mono uppercase tracking-[0.06em] text-[var(--ink-2)] mt-1">
              {t('landing.bnsSections')}
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenBnssExplorer?.(null)}
            className="min-h-[44px] p-4 hover:text-[var(--vermilion)] transition-colors"
          >
            <div className="font-serif text-4xl sm:text-5xl font-bold text-[var(--ink)] tabular-nums">
              <AnimatedCounter target={531} />
            </div>
            <div className="text-[13px] font-mono uppercase tracking-[0.06em] text-[var(--ink-2)] mt-1">
              {t('landing.bnssSections')}
            </div>
          </button>

          <button
            type="button"
            onClick={() => onOpenBsaExplorer?.(null)}
            className="col-span-2 sm:col-span-1 min-h-[44px] p-4 hover:text-[var(--vermilion)] transition-colors"
          >
            <div className="font-serif text-4xl sm:text-5xl font-bold text-[var(--ink)] tabular-nums">
              <AnimatedCounter target={170} />
            </div>
            <div className="text-[13px] font-mono uppercase tracking-[0.06em] text-[var(--ink-2)] mt-1">
              {t('landing.bsaSections')}
            </div>
          </button>
        </div>
      </section>

      {/* e) Built for everyone: Staggered grid */}
      <section
        ref={audienceRef}
        className={`py-16 sm:py-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto reveal-section ${audienceVisible ? 'is-visible' : ''}`}
      >
        <SectionHeader number="04" label={t('landing.sec04Label')} title={t('landing.sec04Title')} />

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {audienceCards.map((card, idx) => (
            <div
              key={card.id}
              style={{ transitionDelay: `${Math.min(idx, 4) * 80}ms` }}
              className={`stagger-card printed-card p-6 flex flex-col justify-between transition-transform duration-200 md:hover:-translate-y-1 ${
                idx % 2 === 1 ? 'lg:mt-6' : ''
              }`}
            >
              <div>
                <span className="text-[13px] font-mono text-[var(--vermilion)] font-bold tabular-nums">
                  0{idx + 1}
                </span>
                <h3 className="font-serif text-2xl font-bold text-[var(--ink)] mt-1 mb-2.5">
                  {card.title}
                </h3>
                <p className="text-base text-[var(--ink-2)] leading-relaxed mb-6">
                  {card.benefit}
                </p>
              </div>
              <button
                type="button"
                onClick={() => handleAudienceClick(card.target)}
                className="min-h-[44px] inline-flex items-center gap-1.5 text-sm font-semibold text-[var(--peacock)] hover:text-[var(--vermilion)] underline underline-offset-4 text-left"
              >
                <span>{card.ctaLabel}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      </section>

      {/* f) Know your rights in 60 seconds: Horizontal scroll-snap + progress bar */}
      <section
        ref={rightsRef}
        className={`py-16 px-4 sm:px-6 lg:px-8 bg-[var(--paper-2)] border-t border-[var(--rule)] reveal-section ${rightsVisible ? 'is-visible' : ''}`}
      >
        <div className="max-w-7xl mx-auto">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <SectionHeader number="05" label={t('landing.sec05Label')} title={t('landing.sec05Title')} />
            <div className="hidden sm:flex items-center gap-2 mb-10">
              <button
                type="button"
                onClick={() => scrollStrip(-1)}
                aria-label={t('landing.scrollLeft')}
                className="min-w-[44px] min-h-[44px] rounded-full bg-[var(--paper)] border border-[var(--ink)] flex items-center justify-center text-[var(--ink)] hover:text-[var(--vermilion)]"
              >
                <ChevronLeft className="w-5 h-5" />
              </button>
              <button
                type="button"
                onClick={() => scrollStrip(1)}
                aria-label={t('landing.scrollRight')}
                className="min-w-[44px] min-h-[44px] rounded-full bg-[var(--paper)] border border-[var(--ink)] flex items-center justify-center text-[var(--ink)] hover:text-[var(--vermilion)]"
              >
                <ChevronRight className="w-5 h-5" />
              </button>
            </div>
          </div>

          <p className="text-[13px] font-medium text-[var(--ink-2)] mb-4">
            {t('common.disclaimerShort')}
          </p>

          <div
            ref={stripRef}
            onScroll={handleStripScroll}
            className="flex gap-5 overflow-x-auto snap-x snap-mandatory pb-4"
          >
            {rightsTips.map((tip, idx) => (
              <article
                key={tip.id}
                style={{ transitionDelay: `${Math.min(idx, 4) * 80}ms` }}
                className="stagger-card snap-start shrink-0 w-72 sm:w-80 printed-card p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <div className="w-11 h-11 rounded-lg bg-[var(--paper-2)] border border-[var(--rule)] flex items-center justify-center">
                      {RIGHT_SVGS[idx % RIGHT_SVGS.length]}
                    </div>
                    <span className="text-[13px] font-mono font-semibold px-2.5 py-0.5 rounded border border-[var(--peacock)] text-[var(--peacock)]">
                      {tip.ref}
                    </span>
                  </div>
                  <h3 className="font-serif text-xl font-bold text-[var(--ink)] mb-2">
                    {tip.title}
                  </h3>
                  <p className="text-sm text-[var(--ink-2)] leading-relaxed">
                    {tip.body}
                  </p>
                </div>
                <div className="mt-4 pt-3 border-t border-[var(--rule)] flex items-center gap-1.5 text-[13px] text-[var(--peacock)] font-medium">
                  <ShieldCheck className="w-4 h-4 shrink-0" />
                  <span>{t('common.generalInfo')}</span>
                </div>
              </article>
            ))}
          </div>

          {/* Scroll Progress Bar */}
          <div className="mt-3 h-1 w-full bg-[var(--rule)] rounded-full overflow-hidden" aria-hidden="true">
            <div
              style={{ width: `${Math.max(15, stripProgress)}%` }}
              className="h-full bg-[var(--vermilion)] transition-[width] duration-150"
            />
          </div>
        </div>
      </section>

      {/* g) Editorial Footer with Vermilion Rule & Large Serif Wordmark */}
      <footer className="py-14 px-4 sm:px-6 lg:px-8 bg-[var(--paper)] border-t-2 border-[var(--vermilion)] pb-[max(2.5rem,env(safe-area-inset-bottom))]">
        <div className="max-w-7xl mx-auto grid grid-cols-1 md:grid-cols-12 gap-8 items-start">
          <div className="md:col-span-6 space-y-3">
            <div className="flex items-center gap-2.5">
              <BookOpen className="w-6 h-6 text-[var(--vermilion)]" />
              <span className="font-serif text-3xl font-bold tracking-[0.06em] text-[var(--ink)]">
                VIDHI
              </span>
            </div>
            <p className="text-sm text-[var(--ink-2)] max-w-xl leading-relaxed">
              {t('common.disclaimerFull')}
            </p>
            <p className="text-[13px] font-medium text-[var(--ink)]">
              {t('common.languagesLabel')}: English · हिन्दी · मराठी
            </p>
          </div>

          <div className="md:col-span-3 space-y-2">
            <h3 className="text-[13px] font-mono uppercase tracking-wider font-semibold text-[var(--ink-2)]">
              {t('landing.footerStatutoryCodes')}
            </h3>
            <ul className="space-y-1 text-sm">
              <li>
                <button type="button" onClick={() => onOpenBnsExplorer?.(null)} className="min-h-[44px] text-[var(--ink)] hover:text-[var(--vermilion)]">
                  {t('landing.footerBns')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenBnssExplorer?.(null)} className="min-h-[44px] text-[var(--ink)] hover:text-[var(--vermilion)]">
                  {t('landing.footerBnss')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenBsaExplorer?.(null)} className="min-h-[44px] text-[var(--ink)] hover:text-[var(--vermilion)]">
                  {t('landing.footerBsa')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenCompare?.()} className="min-h-[44px] text-[var(--ink)] hover:text-[var(--vermilion)]">
                  {t('landing.footerCompare')}
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-3 space-y-2">
            <h3 className="text-[13px] font-mono uppercase tracking-wider font-semibold text-[var(--ink-2)]">
              {t('landing.footerToolsResources')}
            </h3>
            <ul className="space-y-1 text-sm">
              <li>
                <button type="button" onClick={() => onOpenActionChecklists?.()} className="min-h-[44px] text-[var(--vermilion)] font-semibold hover:underline">
                  {t('landing.footerSos')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenCaseLibrary?.()} className="min-h-[44px] text-[var(--ink)] hover:text-[var(--vermilion)]">
                  {t('landing.footerCaseLib')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenLegalSources?.()} className="min-h-[44px] text-[var(--ink)] hover:text-[var(--vermilion)]">
                  {t('landing.footerSources')}
                </button>
              </li>
              <li>
                <button type="button" onClick={() => onOpenAbout?.()} className="min-h-[44px] text-[var(--ink)] hover:text-[var(--vermilion)]">
                  {t('landing.footerAbout')}
                </button>
              </li>
            </ul>
          </div>
        </div>
      </footer>
    </div>
  );
};
