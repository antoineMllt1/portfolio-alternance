import React, { useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Eye, ChevronUp, ChevronDown } from 'lucide-react';

export default function IntelProgress({
  content,
  intelPercent,
  declassifiedCount,
  totalCases,
  watchedVideos,
  clickedGithub,
  visitedContact,
  switchedLang,
}) {
  const [expanded, setExpanded] = useState(false);

  return (
    <motion.div
      initial={{ y: 100, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ delay: 1, duration: 0.5 }}
      className="fixed bottom-6 right-6 z-50"
    >
      <div
        className="bg-void-50/95 backdrop-blur-md border border-gold/20 rounded-xl shadow-2xl cursor-pointer"
        onClick={() => setExpanded(!expanded)}
      >
        {/* Main bar */}
        <div className="flex items-center gap-3 px-4 py-3">
          <div className="relative">
            <Eye className="w-4 h-4 text-gold" />
            {intelPercent >= 100 && (
              <span className="absolute -top-1 -right-1 w-2 h-2 bg-declassified rounded-full animate-pulse" />
            )}
          </div>
          <div className="flex items-center gap-2">
            <span className="font-mono text-[10px] text-gold/60 uppercase tracking-wider">
              {content.title}
            </span>
            <motion.span
              key={intelPercent}
              initial={{ scale: 1.3, color: '#D4A843' }}
              animate={{ scale: 1, color: intelPercent >= 100 ? '#22C55E' : '#E5E7EB' }}
              className="font-mono text-sm font-bold"
            >
              {intelPercent}%
            </motion.span>
          </div>
          {expanded ? (
            <ChevronDown className="w-3.5 h-3.5 text-white/30" />
          ) : (
            <ChevronUp className="w-3.5 h-3.5 text-white/30" />
          )}
        </div>

        {/* Progress bar */}
        <div className="px-4 pb-3">
          <div className="h-1 bg-white/5 rounded-full overflow-hidden">
            <motion.div
              className={`h-full rounded-full ${intelPercent >= 100 ? 'bg-declassified' : 'bg-gold'}`}
              animate={{ width: `${intelPercent}%` }}
              transition={{ duration: 0.5 }}
            />
          </div>
        </div>

        {/* Expanded breakdown */}
        <AnimatePresence>
          {expanded && (
            <motion.div
              initial={{ height: 0, opacity: 0 }}
              animate={{ height: 'auto', opacity: 1 }}
              exit={{ height: 0, opacity: 0 }}
              className="overflow-hidden border-t border-white/5"
            >
              <div className="p-4 space-y-2">
                <p className="font-mono text-[9px] text-gold/40 tracking-wider uppercase mb-2">
                  {content.breakdown}
                </p>
                <IntelRow label={content.cases} value={`${declassifiedCount}/${totalCases}`} done={declassifiedCount > 0} />
                <IntelRow label={content.videos} value={watchedVideos} done={watchedVideos > 0} />
                <IntelRow label={content.github} value={clickedGithub} done={clickedGithub > 0} />
                <IntelRow label={content.contact} value={visitedContact ? '1' : '0'} done={visitedContact} />
                <IntelRow label={content.lang} value={switchedLang ? '1' : '0'} done={switchedLang} />
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </motion.div>
  );
}

function IntelRow({ label, value, done }) {
  return (
    <div className="flex items-center justify-between font-mono text-[10px]">
      <span className={done ? 'text-white/60' : 'text-white/20'}>{label}</span>
      <span className={done ? 'text-declassified font-bold' : 'text-white/20'}>{value}</span>
    </div>
  );
}
