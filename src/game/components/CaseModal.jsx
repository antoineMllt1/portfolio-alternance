import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  X, Calendar, Trophy, ChevronRight, ExternalLink,
  FileText, AlertTriangle, Target, Zap, MessageSquare, Play
} from 'lucide-react';

export default function CaseModal({
  project,
  lang,
  content,
  onClose,
  onVideoWatch,
  onGithubClick,
}) {
  const [activeMedia, setActiveMedia] = useState('video');

  useEffect(() => {
    if (project) {
      if (project.looker) setActiveMedia('looker');
      else if (project.video) setActiveMedia('video');
      else if (project.image) setActiveMedia('image');
    }
  }, [project]);

  if (!project) return null;

  const handleVideoPlay = () => {
    onVideoWatch(project.id);
  };

  const handleGithubClick = () => {
    onGithubClick(project.id);
  };

  return (
    <AnimatePresence>
      <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="absolute inset-0 bg-void/80 backdrop-blur-sm"
        />

        <motion.div
          initial={{ opacity: 0, scale: 0.95, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.95, y: 20 }}
          transition={{ type: 'spring', damping: 25, stiffness: 300 }}
          className="bg-void-50 border border-white/10 rounded-2xl shadow-2xl w-full max-w-3xl relative z-10 overflow-hidden max-h-[90vh] overflow-y-auto"
        >
          {/* Close button */}
          <button
            onClick={onClose}
            className="absolute top-4 right-4 p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors z-20 border border-white/10"
          >
            <X className="w-4 h-4 text-white/60" />
          </button>

          {/* Header */}
          <div className="bg-void-200 border-b border-white/10 p-6 md:p-8">
            <div className="flex items-center gap-3 mb-3">
              <FileText className="w-4 h-4 text-gold" />
              <span className="font-mono text-[10px] text-gold tracking-[0.3em]">
                {content.caseFile} #{project.caseNumber} — [{content.status}: {content.declassified || 'DECLASSIFIED'}]
              </span>
            </div>
            <h3 className="font-serif text-2xl md:text-3xl font-bold text-white mb-3">
              {project.title[lang]}
            </h3>
            <div className="inline-flex items-center gap-2 bg-gold/10 text-gold px-4 py-1.5 rounded-lg font-mono text-sm font-bold border border-gold/20">
              {project.resultType === 'time' && <Calendar className="w-4 h-4" />}
              {project.resultType === 'award' && <Trophy className="w-4 h-4" />}
              {project.resultType === 'metric' && <ChevronRight className="w-4 h-4" />}
              {content.resultLabel}: {project.result[lang]}
            </div>
          </div>

          <div className="p-6 md:p-8 space-y-6">
            {/* Evidence / Media */}
            {(project.looker || project.video || project.image) && (
              <div className="space-y-3">
                <div className="flex items-center gap-2 mb-2">
                  <Play className="w-4 h-4 text-gold/60" />
                  <span className="font-mono text-[10px] text-gold/60 tracking-[0.2em] uppercase">
                    {content.evidence}
                  </span>
                </div>

                {/* Media switcher */}
                {((project.video && project.image) || (project.looker && project.video)) && (
                  <div className="flex gap-2">
                    {project.video && (
                      <button
                        onClick={() => setActiveMedia('video')}
                        className={`px-3 py-1.5 rounded-lg font-mono text-[10px] font-bold transition-all ${
                          activeMedia === 'video' ? 'bg-gold text-void' : 'bg-white/5 text-white/40 hover:bg-white/10'
                        }`}
                      >
                        {content.demo}
                      </button>
                    )}
                    {project.image && (
                      <button
                        onClick={() => setActiveMedia('image')}
                        className={`px-3 py-1.5 rounded-lg font-mono text-[10px] font-bold transition-all ${
                          activeMedia === 'image' ? 'bg-gold text-void' : 'bg-white/5 text-white/40 hover:bg-white/10'
                        }`}
                      >
                        {content.arch}
                      </button>
                    )}
                  </div>
                )}

                <div className="w-full aspect-video bg-void rounded-xl overflow-hidden border border-white/5">
                  {activeMedia === 'looker' && project.looker && (
                    <iframe
                      src={project.looker}
                      className="w-full h-full border-0"
                      allowFullScreen
                      loading="lazy"
                    />
                  )}
                  {activeMedia === 'video' && project.video && (
                    <video
                      src={project.video}
                      controls
                      autoPlay
                      loop
                      muted
                      onPlay={handleVideoPlay}
                      className="w-full h-full object-cover"
                    />
                  )}
                  {activeMedia === 'image' && project.image && (
                    <img
                      src={project.image}
                      alt="Architecture"
                      className="w-full h-full object-contain bg-void-100"
                    />
                  )}
                </div>
              </div>
            )}

            {/* Anonymized data notice */}
            {project.noDataExplanation && (project.video || project.image || project.looker) && (
              <div className="bg-classified/5 border border-classified/10 p-4 rounded-xl flex items-center gap-3">
                <AlertTriangle className="w-5 h-5 text-classified/60 shrink-0" />
                <div>
                  <h4 className="font-mono text-xs font-bold text-classified/80 mb-0.5">{content.noData}</h4>
                  <p className="text-white/40 text-xs italic">{project.noDataExplanation[lang]}</p>
                </div>
              </div>
            )}

            {/* Privacy fallback */}
            {project.privacyNotice && !project.looker && !project.video && !project.image && (
              <div className="bg-classified/5 border border-classified/10 p-6 rounded-xl text-center">
                <AlertTriangle className="w-8 h-8 text-classified/40 mx-auto mb-3" />
                <h4 className="font-mono text-sm font-bold text-classified mb-2">{content.privacy}</h4>
                <p className="text-white/40 text-sm">{project.privacyNotice[lang]}</p>
              </div>
            )}

            {/* Sector */}
            <div className="flex gap-3">
              <div className="bg-white/5 border border-white/5 px-4 py-2 rounded-lg">
                <p className="font-mono text-[9px] text-gold/40 tracking-wider mb-0.5">{content.sectorLabel}</p>
                <p className="font-mono text-sm font-bold text-white">{project.sector[lang]}</p>
              </div>
              {project.contextTag && (
                <div className="bg-gold/10 border border-gold/20 px-4 py-2 rounded-lg">
                  <p className="font-mono text-[9px] text-gold/40 tracking-wider mb-0.5">{content.scopeLabel}</p>
                  <p className="font-mono text-sm font-bold text-gold">{project.contextTag[lang]}</p>
                </div>
              )}
            </div>

            {project.engagementNote && (
              <div className="bg-gold/5 border border-gold/10 p-5 rounded-xl">
                <h4 className="font-mono text-xs font-bold text-gold tracking-wider mb-3">{content.scopeLabel}</h4>
                <p className="text-white/60 text-sm leading-relaxed">{project.engagementNote[lang]}</p>
              </div>
            )}

            {/* Field Notes */}
            <div className="bg-gold/5 border border-gold/10 p-5 rounded-xl">
              <h4 className="flex items-center gap-2 font-mono text-xs font-bold text-gold tracking-wider mb-3">
                <MessageSquare className="w-4 h-4" /> {content.fieldNotes}
              </h4>
              <p className="text-white/70 text-sm italic leading-relaxed">
                "{project.pitch[lang]}"
              </p>
            </div>

            {/* Situation Report + Operation Details */}
            <div className="grid md:grid-cols-2 gap-4">
              <div className="bg-void/50 border border-white/5 p-5 rounded-xl">
                <h4 className="flex items-center gap-2 font-mono text-xs font-bold text-classified tracking-wider mb-3">
                  <Target className="w-4 h-4" /> {content.situationReport}
                </h4>
                <p className="text-white/50 text-sm leading-relaxed">{project.problem[lang]}</p>
              </div>

              <div className="bg-void/50 border border-white/5 p-5 rounded-xl">
                <h4 className="flex items-center gap-2 font-mono text-xs font-bold text-gold tracking-wider mb-3">
                  <Zap className="w-4 h-4" /> {content.operationDetails}
                </h4>
                <p className="text-white/50 text-sm leading-relaxed">{project.solution[lang]}</p>
              </div>
            </div>

            {/* Mission Outcome */}
            <div className="bg-declassified/5 border border-declassified/10 p-5 rounded-xl">
              <h4 className="flex items-center gap-2 font-mono text-xs font-bold text-declassified tracking-wider mb-3">
                <Trophy className="w-4 h-4" /> {content.missionOutcome}
              </h4>
              <p className="text-white/70 text-sm leading-relaxed">{project.impact[lang]}</p>
            </div>
          </div>

          {/* Footer */}
          <div className="bg-void border-t border-white/5 p-5 flex justify-end gap-3">
            <button
              onClick={onClose}
              className="px-5 py-2 font-mono text-xs text-white/40 hover:text-white/60 hover:bg-white/5 rounded-lg transition-colors"
            >
              {content.close}
            </button>
            {project.link && project.link !== '#' && (
              <a
                href={project.link}
                target="_blank"
                rel="noreferrer"
                onClick={handleGithubClick}
                className="flex items-center gap-2 px-5 py-2 bg-gold text-void font-mono text-xs font-bold rounded-lg hover:bg-gold-100 transition-colors"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                {project.link.includes('github.com') ? content.githubLink : content.externalLink}
              </a>
            )}
          </div>
        </motion.div>
      </div>
    </AnimatePresence>
  );
}
