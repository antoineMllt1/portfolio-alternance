import React, { useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Award } from 'lucide-react';

export default function AchievementToast({ achievement, lang, title, onDismiss }) {
  const dismissRef = useRef(onDismiss);
  dismissRef.current = onDismiss;
  const timerRef = useRef(null);

  useEffect(() => {
    if (timerRef.current) clearTimeout(timerRef.current);
    if (achievement) {
      timerRef.current = setTimeout(() => dismissRef.current(), 3500);
    }
    return () => { if (timerRef.current) clearTimeout(timerRef.current); };
  }, [achievement?.id]);

  return (
    <AnimatePresence mode="wait">
      {achievement && (
        <motion.div
          key={achievement.id}
          initial={{ x: 400, opacity: 0 }}
          animate={{ x: 0, opacity: 1 }}
          exit={{ x: 400, opacity: 0 }}
          transition={{ type: 'spring', damping: 25, stiffness: 200 }}
          className="fixed top-20 right-6 z-[60] max-w-xs"
        >
          <div className="bg-void-50/95 backdrop-blur-md border border-gold/30 rounded-xl p-4 shadow-2xl glow-gold">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-lg bg-gold/10 flex items-center justify-center border border-gold/20 shrink-0">
                <Award className="w-5 h-5 text-gold" />
              </div>
              <div>
                <p className="font-mono text-[9px] text-gold tracking-[0.3em] uppercase mb-0.5">
                  {title}
                </p>
                <p className="font-bold text-white text-sm">
                  {achievement[lang]}
                </p>
                <p className="font-mono text-[10px] text-white/30 mt-0.5">
                  {achievement.desc[lang]}
                </p>
              </div>
            </div>
            {/* Progress bar animation */}
            <motion.div
              className="h-0.5 bg-gold/30 rounded-full mt-3"
              initial={{ width: '100%' }}
              animate={{ width: '0%' }}
              transition={{ duration: 3.5, ease: 'linear' }}
            />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
