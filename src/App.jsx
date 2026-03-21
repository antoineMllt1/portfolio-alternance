import React, { useState, useRef, useCallback } from 'react';
import { AnimatePresence } from 'framer-motion';

import { projects } from './data/projects';
import { translations } from './data/translations';
import useGameState from './hooks/useGameState';

import IntroSequence from './components/IntroSequence';
import DossierHeader from './components/DossierHeader';
import HeroClassified from './components/HeroClassified';
import CaseBoard from './components/CaseBoard';
import CaseModal from './components/CaseModal';
import ProfileDossier from './components/ProfileDossier';
import ContactTerminal from './components/ContactTerminal';
import IntelProgress from './components/IntelProgress';
import AchievementToast from './components/AchievementToast';

export default function App() {
  const [lang, setLang] = useState('fr');
  const [showIntro, setShowIntro] = useState(true);
  const [selectedProject, setSelectedProject] = useState(null);

  const casesRef = useRef(null);
  const contactRef = useRef(null);

  const gameState = useGameState();
  const content = translations[lang];

  const handleIntroComplete = useCallback(() => {
    setShowIntro(false);
  }, []);

  const handleSelectCase = useCallback((project) => {
    gameState.declassifyCase(project.id);
    setSelectedProject(project);
  }, [gameState]);

  const handleCloseModal = useCallback(() => {
    setSelectedProject(null);
  }, []);

  const scrollToSection = (ref) => {
    ref.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="min-h-screen bg-void font-sans text-gray-200">
      {/* Subtle scan lines */}
      <div className="scanline" />
      <div className="noise" />

      {/* Intro sequence */}
      <AnimatePresence>
        {showIntro && (
          <IntroSequence content={content.intro} onComplete={handleIntroComplete} />
        )}
      </AnimatePresence>

      {/* Header */}
      {!showIntro && (
        <>
          <DossierHeader
            content={content.header}
            lang={lang}
            setLang={setLang}
            clearanceLevel={gameState.clearanceLevel}
            clearanceLabels={gameState.clearanceLabels}
            declassifiedCount={gameState.declassifiedCases.size}
            totalCases={gameState.totalCases}
            onLangSwitch={gameState.recordLangSwitch}
          />

          {/* Hero */}
          <HeroClassified
            content={content.hero}
            clearanceLevel={gameState.clearanceLevel}
            onInvestigate={() => scrollToSection(casesRef)}
            onBriefing={() => scrollToSection(contactRef)}
          />

          {/* Case Board */}
          <CaseBoard
            projects={projects}
            lang={lang}
            content={content.cases}
            declassifiedCases={gameState.declassifiedCases}
            onSelectCase={handleSelectCase}
            casesRef={casesRef}
          />

          {/* Profile Dossier */}
          <ProfileDossier
            content={content.profile}
            isUnlocked={gameState.clearanceLevel >= 3}
          />

          {/* Contact Terminal */}
          <ContactTerminal
            content={content.contact}
            contactRef={contactRef}
            onContactVisit={gameState.recordContactVisit}
          />

          {/* Footer */}
          <footer className="bg-void border-t border-white/5 py-6 text-center font-mono text-[10px] text-white/20 tracking-wider">
            &copy; {new Date().getFullYear()} ANTOINE MILLOT &mdash; CLASSIFIED
          </footer>

          {/* Intel Progress Widget */}
          <IntelProgress
            content={content.intel}
            intelPercent={gameState.intelPercent}
            declassifiedCount={gameState.declassifiedCases.size}
            totalCases={gameState.totalCases}
            watchedVideos={gameState.watchedVideos.size}
            clickedGithub={gameState.clickedGithub.size}
            visitedContact={gameState.visitedContact}
            switchedLang={gameState.switchedLang}
          />

          {/* Achievement Toasts */}
          <AchievementToast
            achievement={gameState.achievementQueue[0] || null}
            lang={lang}
            title={content.achievements.title}
            onDismiss={gameState.dismissAchievement}
          />
        </>
      )}

      {/* Case Modal */}
      <AnimatePresence>
        {selectedProject && (
          <CaseModal
            project={selectedProject}
            lang={lang}
            content={content.modal}
            onClose={handleCloseModal}
            onVideoWatch={gameState.recordVideoWatch}
            onGithubClick={gameState.recordGithubClick}
          />
        )}
      </AnimatePresence>
    </div>
  );
}
