import React from 'react';
import { motion } from 'framer-motion';
import { Lock, Unlock, Calendar, Trophy, ChevronRight } from 'lucide-react';

export default function CaseFile({ project, lang, content, isDeclassified, onDeclassify }) {
  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 30 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      whileHover={{ y: -4 }}
      className={`relative bg-void-50 rounded-xl border overflow-hidden cursor-pointer group transition-all duration-300 ${
        isDeclassified
          ? 'border-declassified/20 glow-green'
          : 'border-white/5 hover:border-gold/20'
      }`}
      onClick={() => onDeclassify(project)}
    >
      {/* Top color bar */}
      <div className={`h-1 ${isDeclassified ? 'bg-declassified' : 'bg-classified/50'}`} />

      <div className="p-5 paper-texture">
        {/* Case header */}
        <div className="flex items-center justify-between mb-4">
          <span className="font-mono text-[10px] text-gold/60 tracking-[0.2em] uppercase">
            {content.casePrefix} #{project.caseNumber}
          </span>

          {isDeclassified ? (
            <motion.span
              initial={{ scale: 3, opacity: 0, rotate: -12 }}
              animate={{ scale: 1, opacity: 1, rotate: -12 }}
              className="stamp-declassified"
            >
              {content.declassified}
            </motion.span>
          ) : (
            <span className="flex items-center gap-1.5 font-mono text-[10px] text-classified tracking-wider">
              <Lock className="w-3 h-3" />
              {content.sealed}
            </span>
          )}
        </div>

        {/* Logos */}
        {project.logos && project.logos.length > 0 && (
          <div className="flex gap-2 mb-3">
            {project.logos.map((logo, i) => (
              <div key={i} className="bg-white/90 p-1 rounded h-7 flex items-center justify-center min-w-[1.8rem]">
                {logo.includes('.') ? (
                  <img src={logo} alt="" className="h-full w-auto object-contain" />
                ) : (
                  <span className="font-serif font-black text-void text-[10px] tracking-tight leading-none">{logo}</span>
                )}
              </div>
            ))}
          </div>
        )}

        {/* Title */}
        <h3 className="font-serif text-lg font-bold text-white mb-1 group-hover:text-gold transition-colors">
          {project.title[lang]}
        </h3>
        <p className="text-white/40 text-sm mb-4">{project.tagline[lang]}</p>
        {project.contextTag && (
          <div className="mb-4">
            <span className="inline-flex items-center rounded border border-gold/20 bg-gold/10 px-2 py-1 font-mono text-[9px] font-bold uppercase tracking-[0.18em] text-gold">
              {project.contextTag[lang]}
            </span>
          </div>
        )}

        {/* Result badge */}
        <div className="flex items-center justify-between">
          <span className="font-mono text-[10px] uppercase tracking-wider text-white/30 bg-white/5 px-2 py-1 rounded">
            {project.sector[lang]}
          </span>

          <div className={`flex items-center gap-1.5 font-mono text-xs font-bold px-3 py-1.5 rounded-lg ${
            isDeclassified ? 'bg-gold/10 text-gold' : 'bg-white/5 text-white/30'
          }`}>
            {project.resultType === 'time' && <Calendar className="w-3 h-3" />}
            {project.resultType === 'award' && <Trophy className="w-3 h-3" />}
            {project.resultType === 'metric' && <ChevronRight className="w-3 h-3" />}
            {isDeclassified ? project.result[lang] : '???'}
          </div>
        </div>

        {/* Declassify hover overlay */}
        {!isDeclassified && (
          <div className="absolute inset-0 bg-void/60 backdrop-blur-[2px] flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity">
            <span className="flex items-center gap-2 font-mono text-sm font-bold text-gold bg-gold/10 px-5 py-2.5 rounded-lg border border-gold/30">
              <Unlock className="w-4 h-4" />
              {content.declassify}
            </span>
          </div>
        )}
      </div>
    </motion.div>
  );
}
