import React from 'react';
import { motion } from 'framer-motion';
import { Search, MessageSquare } from 'lucide-react';

function RedactedField({ label, value, isRevealed, redactedText }) {
  return (
    <div className="flex items-center gap-3 py-2 border-b border-white/5">
      <span className="font-mono text-[10px] text-gold/60 uppercase tracking-wider w-28 shrink-0">
        {label}
      </span>
      {isRevealed ? (
        <motion.span
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="font-mono text-sm text-gold font-bold"
        >
          {value}
        </motion.span>
      ) : (
        <span className="redacted-bar font-mono text-sm">
          {redactedText}
        </span>
      )}
    </div>
  );
}

export default function HeroClassified({ content, clearanceLevel, onInvestigate, onBriefing }) {
  return (
    <section className="pt-24 pb-16 px-6 max-w-5xl mx-auto min-h-[85vh] flex flex-col justify-center relative">
      {/* CLASSIFIED watermark */}
      <div className="absolute inset-0 flex items-center justify-center pointer-events-none overflow-hidden">
        <span className="font-mono font-black text-[8rem] md:text-[14rem] text-white/[0.02] -rotate-12 tracking-[0.2em] select-none whitespace-nowrap">
          {content.classified}
        </span>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.8, delay: 0.3 }}
        className="relative z-10"
      >
        {/* Document header */}
        <div className="flex items-center gap-3 mb-6">
          <div className="h-px flex-1 bg-gradient-to-r from-gold/30 to-transparent" />
          <span className="font-mono text-[10px] text-gold/50 tracking-[0.3em] uppercase">
            {content.subtitle}
          </span>
          <div className="h-px flex-1 bg-gradient-to-l from-gold/30 to-transparent" />
        </div>

        {/* Main dossier card */}
        <div className="bg-void-50 border border-white/10 rounded-2xl p-6 md:p-10 paper-texture relative overflow-hidden">
          {/* CLASSIFIED stamp */}
          <div className="stamp-classified top-6 right-4 md:top-10 md:right-10 text-4xl md:text-6xl">
            {content.classified}
          </div>

          <div className="flex flex-col md:flex-row gap-8 items-start">
            {/* Photo */}
            <div className="shrink-0">
              <div className="w-28 h-36 bg-void-200 border-2 border-white/10 rounded-lg overflow-hidden relative">
                <img
                  src="/Photo_antoine.jpeg"
                  alt="Subject"
                  className="w-full h-full object-cover grayscale-[30%]"
                />
                <div className="absolute bottom-0 inset-x-0 bg-gradient-to-t from-void to-transparent h-8" />
              </div>
              <p className="font-mono text-[8px] text-white/20 text-center mt-1 tracking-wider">
                PHOTO ID: AM-2024
              </p>
            </div>

            {/* Fields */}
            <div className="flex-1 w-full space-y-0">
              <RedactedField
                label={content.fieldLabels.name}
                value={content.name}
                isRevealed={true}
                redactedText={content.redacted}
              />
              <RedactedField
                label={content.fieldLabels.spec}
                value={content.specialization}
                isRevealed={clearanceLevel >= 2}
                redactedText={content.redacted}
              />
              <RedactedField
                label={content.fieldLabels.school}
                value={content.school}
                isRevealed={true}
                redactedText={content.redacted}
              />
              <RedactedField
                label={content.fieldLabels.avail}
                value={content.availability}
                isRevealed={clearanceLevel >= 2}
                redactedText={content.redacted}
              />
              <RedactedField
                label={content.fieldLabels.threat}
                value={content.threatLevel}
                isRevealed={clearanceLevel >= 3}
                redactedText={content.redacted}
              />
            </div>
          </div>

          {/* Clearance hint */}
          {clearanceLevel < 2 && (
            <motion.p
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 1.5 }}
              className="font-mono text-[10px] text-gold/40 mt-6 text-center tracking-wider"
            >
              * {clearanceLevel === 1 ? 'Declassify 2 cases to reveal redacted fields' : ''}
            </motion.p>
          )}
        </div>

        {/* CTAs */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
          <button
            onClick={onInvestigate}
            className="group flex items-center justify-center gap-3 bg-gold text-void px-8 py-4 rounded-xl font-mono font-bold text-sm tracking-wider hover:bg-gold-100 transition-all hover:-translate-y-0.5 glow-gold"
          >
            <Search className="w-4 h-4" />
            {content.cta1}
          </button>
          <button
            onClick={onBriefing}
            className="flex items-center justify-center gap-3 bg-transparent text-gold border border-gold/30 px-8 py-4 rounded-xl font-mono font-bold text-sm tracking-wider hover:bg-gold/5 transition-all hover:-translate-y-0.5"
          >
            <MessageSquare className="w-4 h-4" />
            {content.cta2}
          </button>
        </div>
      </motion.div>
    </section>
  );
}
