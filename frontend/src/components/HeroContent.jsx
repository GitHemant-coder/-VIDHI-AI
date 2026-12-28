import React from 'react';
import { ArrowRight, BookMarked, Sparkles } from 'lucide-react';

export const HeroContent = ({ 
  currentLang, 
  onOpenAskVidhi, 
  onOpenLegalSources,
  mouseOffset = { x: 0, y: 0 }
}) => {

  const contentMap = {
    en: {
      eyebrow: "AI-POWERED LEGAL ASSISTANCE",
      heading1: "Understand",
      headingHighlight: "Indian Law.",
      heading2: "Without the Legal Jargon.",
      subtext: "Ask questions in simple language and get clear, reliable explanations grounded in authoritative Indian legal sources.",
      primaryCta: "Ask Vidhi",
      secondaryCta: "Explore Legal Sources",
      availableLabel: "Available in",
      disclaimer: "Vidhi provides general legal information, not legal advice. For your specific situation, consult a qualified lawyer.",
    },
    hi: {
      eyebrow: "एआई-संचालित कानूनी सहायता",
      heading1: "भारतीय कानून को",
      headingHighlight: "समझें।",
      heading2: "बिना किसी कानूनी उलझन के।",
      subtext: "सरल भाषा में प्रश्न पूछें और आधिकारिक भारतीय कानूनी स्रोतों पर आधारित स्पष्ट और विश्वसनीय उत्तर पाएं।",
      primaryCta: "विधि से पूछें",
      secondaryCta: "कानूनी स्रोत देखें",
      availableLabel: "उपलब्ध भाषाएं",
      disclaimer: "विधि सामान्य कानूनी जानकारी प्रदान करता है, कानूनी सलाह नहीं। अपनी विशिष्ट स्थिति के लिए किसी योग्य वकील से परामर्श लें।",
    },
    mr: {
      eyebrow: "एआय-सक्षम कायदेशीर सहाय्यक",
      heading1: "भारतीय कायदा",
      headingHighlight: "समजून घ्या.",
      heading2: "कायदेशीर क्लिष्टतेशिवाय.",
      subtext: "सोप्या भाषेत प्रश्न विचारा आणि अधिकृत भारतीय कायदेशीर स्रोतांवर आधारित स्पष्ट आणि विश्वासार्ह माहिती मिळवा.",
      primaryCta: "विधीला विचारा",
      secondaryCta: "कायदेशीर स्रोत पहा",
      availableLabel: "उपलब्ध भाषा",
      disclaimer: "विधी सामान्य कायदेशीर माहिती देते, कायदेशीर सल्ला नाही. तुमच्या विशिष्ट परिस्थितीसाठी पात्र वकिलाचा सल्ला घ्या.",
    }
  };

  const text = contentMap[currentLang] || contentMap.en;

  // Layer 2 subtle parallax shift
  const shiftX = (mouseOffset.x * 0.08).toFixed(2);
  const shiftY = (mouseOffset.y * 0.08).toFixed(2);

  return (
    <div 
      style={{
        transform: `translate3d(${shiftX}px, ${shiftY}px, 0)`,
        transition: 'transform 0.25s cubic-bezier(0.16, 1, 0.3, 1)'
      }}
      className="max-w-2xl lg:max-w-3xl flex flex-col items-start text-left z-20 animate-fade-in-up"
    >
      
      {/* Printed Legal Reference Eyebrow */}
      <div className="inline-flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-[var(--ink)] bg-[var(--paper-2)] mb-5 text-[var(--ink)]">
        <span className="w-2 h-2 rounded-full bg-[var(--vermilion)]" aria-hidden="true" />
        <span className="text-[13px] font-mono font-semibold tracking-[0.08em] uppercase font-sans">
          § 00 · {text.eyebrow}
        </span>
      </div>

      {/* Two-Line Headline with Word-by-Word Masked Reveal */}
      <h1 className="text-[clamp(2.5rem,5vw,3.5rem)] font-serif leading-[1.08] tracking-[-0.02em] text-[var(--ink)] mb-5">
        <span className="block font-semibold">
          {text.heading1.split(' ').map((word, idx) => (
            <span key={idx} className="inline-block overflow-hidden align-bottom mr-[0.22em]">
              <span className="word-reveal" style={{ animationDelay: `${idx * 60}ms` }}>
                {word}
              </span>
            </span>
          ))}
          {text.headingHighlight.split(' ').map((word, idx) => (
            <span key={`h-${idx}`} className="inline-block overflow-hidden align-bottom mr-[0.22em]">
              <span
                className="word-reveal italic font-semibold text-[var(--vermilion)]"
                style={{ animationDelay: `${(text.heading1.split(' ').length + idx) * 60}ms` }}
              >
                {word}
              </span>
            </span>
          ))}
        </span>
        <span className="block font-normal text-[var(--ink)] mt-1">
          {text.heading2.split(' ').map((word, idx) => (
            <span key={`l2-${idx}`} className="inline-block overflow-hidden align-bottom mr-[0.22em]">
              <span
                className="word-reveal"
                style={{ animationDelay: `${(text.heading1.split(' ').length + text.headingHighlight.split(' ').length + idx) * 60}ms` }}
              >
                {word}
              </span>
            </span>
          ))}
        </span>
      </h1>

      {/* Supporting Text */}
      <p className={`text-base sm:text-[17px] text-[var(--ink-2)] max-w-xl font-sans mb-7 ${currentLang !== 'en' ? 'leading-[1.7]' : 'leading-relaxed'}`}>
        {text.subtext}
      </p>

      {/* Action Buttons (Full-width stacked on mobile) */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3.5 w-full sm:w-auto mb-5">
        <button 
          type="button"
          onClick={onOpenAskVidhi}
          className="group flex items-center justify-center gap-3 min-h-[48px] w-full sm:w-auto px-7 py-3.5 rounded-full bg-[var(--ink)] hover:bg-[var(--vermilion)] text-[var(--paper)] font-semibold text-base tracking-wide border border-[var(--ink)] transition-colors duration-200"
        >
          <span>{text.primaryCta}</span>
          <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform duration-200" />
        </button>

        <button 
          type="button"
          onClick={onOpenLegalSources}
          className="group flex items-center justify-center gap-2.5 min-h-[48px] w-full sm:w-auto px-6 py-3.5 rounded-full bg-[var(--paper)] hover:bg-[var(--paper-2)] text-[var(--ink)] font-medium text-base border border-[var(--ink)] transition-colors duration-200"
        >
          <BookMarked className="w-4 h-4 text-[var(--peacock)]" />
          <span>{text.secondaryCta}</span>
        </button>
      </div>

      {/* Language Indicator */}
      <div className="flex items-center gap-2 text-[13px] text-[var(--ink-2)] font-sans mb-4">
        <span>{text.availableLabel}</span>
        <span className="text-[var(--ink)] font-semibold">English</span>
        <span className="text-[var(--vermilion)] font-bold">·</span>
        <span className="text-[var(--ink)] font-semibold">हिन्दी</span>
        <span className="text-[var(--vermilion)] font-bold">·</span>
        <span className="text-[var(--ink)] font-semibold">मराठी</span>
      </div>

      {/* Legal Disclaimer Notice */}
      <p className={`text-[13px] text-[var(--ink-2)] max-w-xl px-4 py-2.5 rounded-lg bg-[var(--paper-2)] border border-[var(--rule)] ${currentLang !== 'en' ? 'leading-[1.7]' : 'leading-relaxed'}`}>
        {text.disclaimer}
      </p>

    </div>
  );
};
