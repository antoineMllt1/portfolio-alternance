import React from 'react';
import { motion } from 'framer-motion';
import { Lock, GraduationCap, Briefcase, Wrench } from 'lucide-react';

export default function ProfileDossier({ content, isUnlocked }) {
  return (
    <section className="py-20 px-6 max-w-5xl mx-auto relative">
      {/* Section header */}
      <div className="flex items-center gap-3 mb-8">
        <div className="h-px w-8 bg-gold" />
        <span className="font-mono text-[10px] text-gold tracking-[0.3em] uppercase">
          {content.title}
        </span>
        <div className="h-px flex-1 bg-gold/10" />
      </div>

      {!isUnlocked ? (
        /* Locked state */
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          viewport={{ once: true }}
          className="bg-void-50 border border-classified/20 rounded-2xl p-12 text-center relative overflow-hidden"
        >
          <div className="absolute inset-0 backdrop-blur-sm bg-void/40" />
          <div className="relative z-10">
            <Lock className="w-12 h-12 text-classified/40 mx-auto mb-4" />
            <h3 className="font-mono text-lg font-bold text-classified mb-2 tracking-wider">
              {content.locked}
            </h3>
            <p className="font-mono text-sm text-white/30">
              {content.lockedSub}
            </p>
          </div>
        </motion.div>
      ) : (
        /* Unlocked state */
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          className="space-y-5"
        >
          {/* Education */}
          <div className="bg-void-50 border border-white/10 rounded-xl p-6 flex items-center gap-5">
            <div className="w-14 h-14 rounded-xl bg-gold/10 flex items-center justify-center shrink-0 border border-gold/20">
              <GraduationCap className="w-7 h-7 text-gold" />
            </div>
            <div>
              <span className="font-mono text-[9px] text-gold/40 tracking-[0.3em] uppercase block mb-1">
                {content.education}
              </span>
              <h4 className="font-bold text-white text-lg">{content.school}</h4>
              <p className="text-white/40 text-sm">{content.program}</p>
            </div>
          </div>

          {/* Skills grid */}
          <div className="grid md:grid-cols-2 gap-5">
            <div className="bg-void-50 border border-white/10 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-gold/10 flex items-center justify-center border border-gold/20">
                  <Briefcase className="w-5 h-5 text-gold" />
                </div>
                <div>
                  <h4 className="font-bold text-white">{content.bizTitle}</h4>
                  <span className="font-mono text-[9px] text-gold/40 tracking-wider uppercase">{content.bizSub}</span>
                </div>
              </div>
              <p className="text-white/50 text-sm leading-relaxed">{content.bizDesc}</p>
            </div>

            <div className="bg-void-50 border border-gold/10 rounded-xl p-6">
              <div className="flex items-center gap-3 mb-3">
                <div className="w-10 h-10 rounded-lg bg-gold/10 flex items-center justify-center border border-gold/20">
                  <Wrench className="w-5 h-5 text-gold" />
                </div>
                <div>
                  <h4 className="font-bold text-white">{content.buildTitle}</h4>
                  <span className="font-mono text-[9px] text-gold/40 tracking-wider uppercase">{content.buildSub}</span>
                </div>
              </div>
              <p className="text-white/50 text-sm leading-relaxed">{content.buildDesc}</p>
            </div>
          </div>
        </motion.div>
      )}
    </section>
  );
}
