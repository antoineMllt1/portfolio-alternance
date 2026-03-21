import React from 'react';
import { motion } from 'framer-motion';
import { Shield, Eye, FileText } from 'lucide-react';

export default function DossierHeader({
  content,
  lang,
  setLang,
  clearanceLevel = 1,
  clearanceLabels = { 1: { fr: 'Stagiaire', en: 'Intern' } },
  declassifiedCount = 0,
  totalCases = 8,
  onLangSwitch,
  onExit,
}) {
  const handleLangToggle = () => {
    const newLang = lang === 'fr' ? 'en' : 'fr';
    setLang(newLang);
    if (onLangSwitch) onLangSwitch();
  };

  return (
    <header className="fixed top-0 w-full glass-dark z-40">
      <div className="max-w-7xl mx-auto px-4 md:px-6 h-14 flex items-center justify-between">
        {/* Left: Dossier title */}
        <div className="flex items-center gap-3">
          <FileText className="w-4 h-4 text-gold hidden sm:block" />
          <span className="font-mono text-xs md:text-sm font-bold tracking-[0.15em] text-gold">
            {content.dossier} <span className="text-white/40">//</span> ANTOINE MILLOT
          </span>
        </div>

        {/* Center: Clearance + Cases */}
        <div className="hidden md:flex items-center gap-6">
          {/* Clearance badge */}
          <div className="flex items-center gap-2">
            <Shield className="w-3.5 h-3.5 text-gold/60" />
            <span className="font-mono text-[10px] text-white/40 uppercase tracking-wider">
              {content.clearance}:
            </span>
            <motion.span
              key={clearanceLevel}
              initial={{ scale: 1.3, color: '#D4A843' }}
              animate={{ scale: 1, color: '#E5E7EB' }}
              className="font-mono text-xs font-bold"
            >
              LVL {clearanceLevel} — {clearanceLabels[clearanceLevel][lang]}
            </motion.span>
          </div>

          {/* Cases counter */}
          <div className="flex items-center gap-2">
            <Eye className="w-3.5 h-3.5 text-gold/60" />
            <span className="font-mono text-xs">
              <span className="text-white/40">{content.cases}:</span>{' '}
              <motion.span
                key={declassifiedCount}
                initial={{ scale: 1.5, color: '#D4A843' }}
                animate={{ scale: 1, color: '#E5E7EB' }}
                className="font-bold"
              >
                {declassifiedCount}
              </motion.span>
              <span className="text-white/40">/{totalCases} {content.solved}</span>
            </span>
          </div>
        </div>

        {/* Right: Lang toggle + traditional link */}
        <div className="flex items-center gap-3">
          {/* Language toggle */}
          <div
            className="relative flex items-center bg-void-50 border border-white/10 rounded-full p-0.5 cursor-pointer w-14 h-6 select-none"
            onClick={handleLangToggle}
          >
            <div className="flex w-full justify-between px-1.5 z-0 font-mono font-bold text-[8px]">
              <span className={lang === 'fr' ? 'text-void' : 'text-white/30'}>FR</span>
              <span className={lang === 'en' ? 'text-void' : 'text-white/30'}>EN</span>
            </div>
            <motion.div
              className="absolute bg-gold rounded-full h-4 w-6 z-10"
              animate={{ x: lang === 'en' ? 28 : 2 }}
              transition={{ type: 'spring', stiffness: 500, damping: 30 }}
            />
          </div>

          {/* Exit button */}
          <button
            onClick={onExit}
            className="flex items-center gap-2 bg-white/5 border border-white/10 px-3 py-1 rounded-full hover:bg-white/10 transition-colors group"
          >
            <span className="font-mono text-[10px] text-white/40 group-hover:text-gold transition-colors">
              {content.traditional}
            </span>
            <div className="w-4 h-4 rounded-full bg-gold/20 flex items-center justify-center group-hover:bg-gold/40 transition-colors">
              <span className="text-[10px] text-gold font-bold">X</span>
            </div>
          </button>

          {/* Mobile cases count */}
          <div className="md:hidden font-mono text-[10px] text-gold">
            {declassifiedCount}/{totalCases}
          </div>
        </div>
      </div>

      {/* Progress bar */}
      <div className="h-px bg-white/5">
        <motion.div
          className="h-full bg-gold/50"
          animate={{ width: `${(declassifiedCount / totalCases) * 100}%` }}
          transition={{ duration: 0.5 }}
        />
      </div>
    </header>
  );
}
