import { useState, useCallback, useRef } from 'react';

const ACHIEVEMENTS = {
  firstContact: { id: 'firstContact', fr: 'Premier Contact', en: 'First Contact', desc: { fr: 'Ouvrir un premier dossier', en: 'Open your first case file' } },
  deepDive: { id: 'deepDive', fr: 'Plongée Profonde', en: 'Deep Dive', desc: { fr: 'Regarder une démo vidéo', en: 'Watch a project demo video' } },
  codeInspector: { id: 'codeInspector', fr: 'Inspecteur Code', en: 'Code Inspector', desc: { fr: 'Consulter un repo GitHub', en: 'Click a GitHub link' } },
  linguist: { id: 'linguist', fr: 'Linguiste', en: 'Linguist', desc: { fr: 'Changer de langue', en: 'Switch language' } },
  persistent: { id: 'persistent', fr: 'Persévérant', en: 'Persistent', desc: { fr: 'Consulter 5+ dossiers', en: 'View 5+ case files' } },
  clearedForDuty: { id: 'clearedForDuty', fr: 'Apte au Service', en: 'Cleared for Duty', desc: { fr: 'Atteindre 100% d\'intel', en: 'Reach 100% intel' } },
  theWholePicture: { id: 'theWholePicture', fr: 'Vision Globale', en: 'The Whole Picture', desc: { fr: 'Consulter les 8 dossiers', en: 'View all 8 case files' } },
};

export default function useGameState() {
  const [declassifiedCases, setDeclassifiedCases] = useState(new Set());
  const [unlockedAchievements, setUnlockedAchievements] = useState(new Set());
  const [achievementQueue, setAchievementQueue] = useState([]);
  const [visitedContact, setVisitedContact] = useState(false);
  const [watchedVideos, setWatchedVideos] = useState(new Set());
  const [clickedGithub, setClickedGithub] = useState(new Set());
  const [switchedLang, setSwitchedLang] = useState(false);
  const pendingRef = useRef(new Set());

  const totalCases = 8;

  const triggerAchievement = useCallback((achievementId) => {
    if (pendingRef.current.has(achievementId)) return;
    pendingRef.current.add(achievementId);
    setUnlockedAchievements(prev => {
      if (prev.has(achievementId)) {
        pendingRef.current.delete(achievementId);
        return prev;
      }
      const next = new Set(prev);
      next.add(achievementId);
      setAchievementQueue(q => [...q, ACHIEVEMENTS[achievementId]]);
      return next;
    });
  }, []);

  const dismissAchievement = useCallback(() => {
    setAchievementQueue(q => q.slice(1));
  }, []);

  const declassifyCase = useCallback((caseId) => {
    setDeclassifiedCases(prev => {
      if (prev.has(caseId)) return prev;
      const next = new Set(prev);
      next.add(caseId);

      if (next.size === 1) triggerAchievement('firstContact');
      if (next.size >= 5) triggerAchievement('persistent');
      if (next.size >= totalCases) triggerAchievement('theWholePicture');

      return next;
    });
  }, [triggerAchievement]);

  const recordVideoWatch = useCallback((caseId) => {
    setWatchedVideos(prev => {
      if (prev.has(caseId)) return prev;
      const next = new Set(prev);
      next.add(caseId);
      if (next.size === 1) triggerAchievement('deepDive');
      return next;
    });
  }, [triggerAchievement]);

  const recordGithubClick = useCallback((caseId) => {
    setClickedGithub(prev => {
      if (prev.has(caseId)) return prev;
      const next = new Set(prev);
      next.add(caseId);
      if (next.size === 1) triggerAchievement('codeInspector');
      return next;
    });
  }, [triggerAchievement]);

  const recordLangSwitch = useCallback(() => {
    if (!switchedLang) {
      setSwitchedLang(true);
      triggerAchievement('linguist');
    }
  }, [switchedLang, triggerAchievement]);

  const recordContactVisit = useCallback(() => {
    setVisitedContact(true);
  }, []);

  // Intel percentage calculation
  const intelPercent = Math.min(100, Math.round(
    (declassifiedCases.size / totalCases) * 64 + // 8% per case = 64% max
    (watchedVideos.size * 3) +                     // 3% per video
    (clickedGithub.size * 2) +                     // 2% per github
    (visitedContact ? 5 : 0) +                     // 5% for contact
    (switchedLang ? 3 : 0)                         // 3% for lang switch
  ));

  // Check for 100% intel achievement
  if (intelPercent >= 100 && !unlockedAchievements.has('clearedForDuty')) {
    triggerAchievement('clearedForDuty');
  }

  // Clearance level
  const clearanceLevel = declassifiedCases.size >= totalCases && visitedContact ? 4
    : declassifiedCases.size >= 5 ? 3
    : declassifiedCases.size >= 2 ? 2
    : 1;

  const clearanceLabels = {
    1: { fr: 'Stagiaire', en: 'Intern' },
    2: { fr: 'Agent', en: 'Agent' },
    3: { fr: 'Agent Senior', en: 'Senior Agent' },
    4: { fr: 'Directeur', en: 'Director' },
  };

  return {
    declassifiedCases,
    declassifyCase,
    unlockedAchievements,
    achievementQueue,
    dismissAchievement,
    recordVideoWatch,
    recordGithubClick,
    recordLangSwitch,
    recordContactVisit,
    visitedContact,
    watchedVideos,
    clickedGithub,
    switchedLang,
    intelPercent,
    clearanceLevel,
    clearanceLabels,
    totalCases,
    ACHIEVEMENTS,
  };
}
