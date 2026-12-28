import React from 'react';
import { X, Scale } from 'lucide-react';
import { ABOUT_CONTENT } from '../content/about';

export const AboutModal = ({ isOpen, onClose }) => {
  if (!isOpen) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="about-vidhi-title"
      className="fixed inset-0 z-[80] flex items-center justify-center p-3 sm:p-6 bg-black/75 backdrop-blur-xl animate-fade-in"
    >
      <div className="relative w-full vidhi-modal-shell frosted-panel rounded-2xl border border-[var(--border)] shadow-2xl overflow-hidden flex flex-col max-h-[90vh] min-w-0">
        {/* Header */}
        <div className="flex items-center justify-between px-5 sm:px-8 py-4 border-b border-[var(--border)] bg-[var(--paper-2)] shrink-0">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-lg bg-[var(--bg-surface-subtle)] border border-[var(--border)] flex items-center justify-center shrink-0">
              <Scale className="w-4 h-4 text-[var(--primary)]" />
            </div>
            <h1
              id="about-vidhi-title"
              className="text-xl sm:text-2xl font-serif font-bold text-[var(--text-heading)] truncate"
            >
              {ABOUT_CONTENT.title}
            </h1>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close About Vidhi"
            className="min-w-[44px] min-h-[44px] flex items-center justify-center rounded-lg hover:bg-[var(--bg-surface-subtle)] text-[var(--text-secondary)] hover:text-[var(--text-primary)] transition-colors shrink-0"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="px-5 sm:px-8 py-6 overflow-y-auto bg-[var(--paper)]">
          <div className="max-w-[68ch] mx-auto space-y-6">
            {ABOUT_CONTENT.sections.map((section) => (
              <section key={section.id} className="space-y-2 pb-5 border-b border-[var(--rule)] last:border-b-0 last:pb-0">
                <h2 className="font-serif text-lg sm:text-xl font-bold text-[var(--text-heading)]">
                  {section.heading}
                </h2>
                <p className="text-[15px] sm:text-base text-[var(--text-secondary)] leading-relaxed">
                  {section.body}
                </p>
              </section>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
