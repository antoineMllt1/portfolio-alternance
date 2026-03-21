import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';

export default function IntroSequence({ content, onComplete }) {
  const [phase, setPhase] = useState(0); // 0=typing1, 1=typing2, 2=granted, 3=done
  const [text1, setText1] = useState('');
  const [text2, setText2] = useState('');
  const [progress, setProgress] = useState(0);

  const line1 = content.line1;
  const line2 = content.line2;

  useEffect(() => {
    if (phase === 0) {
      let i = 0;
      const interval = setInterval(() => {
        if (i < line1.length) {
          setText1(line1.slice(0, i + 1));
          i++;
        } else {
          clearInterval(interval);
          setTimeout(() => setPhase(1), 300);
        }
      }, 35);
      return () => clearInterval(interval);
    }
  }, [phase, line1]);

  useEffect(() => {
    if (phase === 1) {
      let i = 0;
      const interval = setInterval(() => {
        if (i < line2.length) {
          setText2(line2.slice(0, i + 1));
          setProgress(Math.round((i / line2.length) * 100));
          i++;
        } else {
          clearInterval(interval);
          setProgress(100);
          setTimeout(() => setPhase(2), 400);
        }
      }, 30);
      return () => clearInterval(interval);
    }
  }, [phase, line2]);

  useEffect(() => {
    if (phase === 2) {
      setTimeout(() => setPhase(3), 800);
    }
    if (phase === 3) {
      setTimeout(onComplete, 500);
    }
  }, [phase, onComplete]);

  return (
    <AnimatePresence>
      {phase < 3 && (
        <motion.div
          exit={{ opacity: 0 }}
          transition={{ duration: 0.5 }}
          className="fixed inset-0 z-[200] bg-void flex flex-col items-center justify-center cursor-pointer"
          onClick={onComplete}
        >
          {/* Scan line effect */}
          <div className="absolute inset-0 overflow-hidden pointer-events-none">
            <div className="absolute w-full h-px bg-gold/20 animate-scan" />
          </div>

          <div className="max-w-xl w-full px-8 space-y-6">
            {/* Line 1 */}
            <div className="font-mono text-sm text-gold/80">
              <span className="text-gold/40 mr-2">&gt;</span>
              {text1}
              {phase === 0 && <span className="typewriter-cursor" />}
            </div>

            {/* Line 2 */}
            {phase >= 1 && (
              <div className="font-mono text-sm text-gold/80">
                <span className="text-gold/40 mr-2">&gt;</span>
                {text2}
                {phase === 1 && <span className="typewriter-cursor" />}
              </div>
            )}

            {/* Progress bar */}
            {phase >= 1 && (
              <div className="space-y-2">
                <div className="h-1 bg-white/5 rounded-full overflow-hidden">
                  <motion.div
                    className="h-full bg-gold rounded-full"
                    initial={{ width: 0 }}
                    animate={{ width: `${progress}%` }}
                    transition={{ duration: 0.1 }}
                  />
                </div>
                <p className="font-mono text-[10px] text-white/30 text-right">
                  {progress}%
                </p>
              </div>
            )}

            {/* ACCESS GRANTED */}
            {phase >= 2 && (
              <motion.div
                initial={{ opacity: 0, scale: 1.5 }}
                animate={{ opacity: 1, scale: 1 }}
                className="text-center pt-4"
              >
                <span className="font-mono font-bold text-2xl text-declassified tracking-[0.3em] glow-green px-4 py-2 border border-declassified/50">
                  {content.line3}
                </span>
              </motion.div>
            )}
          </div>

          {/* Skip hint */}
          <p className="absolute bottom-8 font-mono text-[10px] text-white/20 tracking-widest uppercase">
            {content.skip}
          </p>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
