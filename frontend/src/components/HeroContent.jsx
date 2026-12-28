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
      
      {/* Eyebrow Badge */}
      <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full glass-pill border border-amber-400/25 mb-6 text-legal-gold">
        <Sparkles className="w-3.5 h-3.5 text-legal-gold animate-pulse-subtle" />
        <span className="text-[11px] sm:text-xs font-semibold tracking-[0.2em] uppercase font-sans">
          {text.eyebrow}
        </span>
      </div>

      {/* Main Editorial Headline */}
      <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-[4.25rem] font-serif leading-[1.08] tracking-[-0.01em] text-legal-ivory mb-6 [text-shadow:_0_3px_20px_rgba(0,0,0,0.85)]">
        <span className="block font-normal">
          {text.heading1}{' '}
          <span className="italic font-semibold text-transparent bg-clip-text bg-gradient-to-r from-amber-100 via-legal-gold-light to-amber-200 drop-shadow-sm">
            {text.headingHighlight}
          </span>
        </span>
        <span className="block font-normal text-legal-ivory/95 mt-1 sm:mt-2">
          {text.heading2}
        </span>
      </h1>

      {/* Supporting Text */}
      <p className={`text-sm sm:text-base md:text-lg text-legal-ivory/90 max-w-xl font-sans font-light mb-8 [text-shadow:_0_2px_12px_rgba(0,0,0,0.9)] ${currentLang !== 'en' ? 'leading-[1.7]' : 'leading-relaxed'}`}>
        {text.subtext}
      </p>

      {/* Action Buttons */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-4 w-full sm:w-auto mb-6">
        
        {/* Primary CTA */}
        <button 
          type="button"
          onClick={onOpenAskVidhi}
          className="group relative flex items-center justify-center gap-3 min-h-[48px] px-8 py-3.5 rounded-full bg-gradient-to-r from-[#F7F4EB] via-[#FFF9EC] to-[#DFC299] hover:from-white hover:to-[#F3D8B0] text-legal-obsidian font-semibold text-base tracking-wide shadow-[0_12px_32px_rgba(197,168,128,0.35)] transition-all duration-300 hover:scale-[1.02] active:scale-[0.98] border border-amber-200"
        >
          <span>{text.primaryCta}</span>
          <ArrowRight className="w-4 h-4 text-legal-obsidian group-hover:translate-x-1 transition-transform duration-200" />
        </button>

        {/* Secondary CTA */}
        <button 
          type="button"
          onClick={onOpenLegalSources}
          className="group flex items-center justify-center gap-2.5 min-h-[48px] px-6 py-3.5 rounded-full glass-panel hover:bg-white/10 text-legal-ivory font-medium text-sm border border-white/20 transition-all duration-300 hover:border-amber-400/40 hover:text-white shadow-lg"
        >
          <BookMarked className="w-4 h-4 text-legal-gold group-hover:scale-110 transition-transform duration-200" />
          <span>{text.secondaryCta}</span>
        </button>
      </div>

      {/* Subtle Language Indicator */}
      <div className="flex items-center gap-2 text-xs text-legal-ivory/85 font-sans tracking-wide [text-shadow:_0_1px_8px_rgba(0,0,0,0.8)] mb-4">
        <span className="font-normal">{text.availableLabel}</span>
        <span className="text-legal-ivory font-medium">English</span>
        <span className="text-amber-400 font-bold">·</span>
        <span className="text-legal-ivory font-medium font-sans">हिन्दी</span>
        <span className="text-amber-400 font-bold">·</span>
        <span className="text-legal-ivory font-medium font-sans">मराठी</span>
      </div>

      {/* Legal Disclaimer Notice */}
      <p className={`text-xs text-legal-ivory/85 max-w-xl px-3.5 py-2.5 rounded-xl glass-panel-subtle border border-amber-500/20 ${currentLang !== 'en' ? 'leading-[1.7]' : 'leading-relaxed'}`}>
        {text.disclaimer}
      </p>

    </div>
  );
};
