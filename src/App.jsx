import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion';
import { GoogleGenerativeAI } from "@google/generative-ai";
import { 
  ArrowRight, 
  Globe2, 
  Trophy, 
  Code2, 
  Calendar, 
  ExternalLink,
  ChevronRight,
  Send,
  X,
  Bot,
  User,
  MapPin,
  Mail,
  Linkedin,
  MessageSquare,
  Briefcase,
  Wrench,
  LineChart,
  ChevronDown,
  ShieldQuestion,
  Search
} from 'lucide-react';

// Game Imports
import useGameState from './game/hooks/useGameState';
import IntroSequence from './game/components/IntroSequence';
import DossierHeader from './game/components/DossierHeader';
import HeroClassified from './game/components/HeroClassified';
import CaseBoard from './game/components/CaseBoard';
import CaseModal from './game/components/CaseModal';
import ProfileDossier from './game/components/ProfileDossier';
import ContactTerminal from './game/components/ContactTerminal';
import IntelProgress from './game/components/IntelProgress';
import AchievementToast from './game/components/AchievementToast';
import { projects as gameProjects } from './game/data/projects';
import { translations as gameTranslations } from './game/data/translations';

// Animation variants
const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: "easeOut" } }
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2
    }
  }
};

export default function App() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  const [selectedProject, setSelectedProject] = useState(null);
  const [lang, setLang] = useState('fr');
  const [isAssistantOpen, setIsAssistantOpen] = useState(false);
  const [activeTab, setActiveTab] = useState('chat'); // 'chat' or 'audit'
  const [auditForm, setAuditForm] = useState({ task: '', time: '', email: '' });
  const [auditSubmitted, setAuditSubmitted] = useState(false);

  // Game Mode State
  const [isGameMode, setIsGameMode] = useState(false);
  const [showGameIntro, setShowGameIntro] = useState(false);
  const [selectedGameProject, setSelectedGameProject] = useState(null);
  const gameState = useGameState();
  const gameContent = gameTranslations?.[lang] || gameTranslations?.['fr'] || {};
  const casesRef = useRef(null);

  const handleStartGame = () => {
    setIsGameMode(true);
    setShowGameIntro(true);
    window.scrollTo(0, 0);
  };

  const handleIntroComplete = useCallback(() => {
    setShowGameIntro(false);
  }, []);

  const handleSelectCase = useCallback((project) => {
    gameState.declassifyCase(project.id);
    setSelectedGameProject(project);
  }, [gameState]);

  // Chat AI State
  const [chatMessages, setChatMessages] = useState([]);
  const [userInput, setUserInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatContainerRef = useRef(null);

  const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY;
  const genAI = new GoogleGenerativeAI(GEMINI_KEY || "");
  
  const systemPrompt = `Tu es l'assistant IA de Antoine Millot. Réponds de manière concise, professionnelle et légèrement enthousiaste.
  
  CONTEXTE ANTOINE :
  - Profil : Étudiant à Eugenia School (promo 2026), spécialisé en IA appliquée au Business et Data Analysis.
  - Vision : Exploiter la Data pour piloter l'impact stratégique et l'IA pour automatiser la valeur ajoutée.
  - Recherche : Alternance en IA / Automation / Data pour Septembre 2026.
  - Projets clés : 
    * IKORY : Automatisation de la prospection immobilière (n8n, Scraping, LLM). gain de temps de 4h/jour.
    * CARREFOUR : Dashboard Looker Studio pour l'optimisation des marges fournisseurs.
    * LVMH : Client intelligence via pipeline IA propriétaire pour structurer des retours terrain.
    * HACKATHON 3M (Malt/Mistral) : Finaliste. Automatisation de qualification de leads.
    * THREE PILLARS : Plateforme Hedge Fund (Next.js/Supabase) pour le suivi de portefeuilles.
  
  CONTEXTE EUGENIA SCHOOL (Groupe Albert School) :
  - École d'excellence alliant Business et IA. Les étudiants sont des "Builders" capables de coder et de comprendre les enjeux stratégiques.
  - Parcours : 2 ans d'apprentissage intensif (Python, Data, LLMs, Business strategy).
  - Brochure disponible pour les recruteurs sur le site.
  
  RÈGLES DE RÉPONSE :
  - Langue : ${lang === 'fr' ? 'Français' : 'English'}.
  - Ne parle PAS de choses hors de son parcours. Si on te pose une question perso ou hors sujet, redirige poliment vers ses projets.
  - Sois concret sur les gains (temps, argent, efficacité) apportés par ses projets.`;

  // Use v1beta for systemInstruction support, fallback to gemini-pro if needed
  const modelOptions = { apiVersion: "v1beta" };
  const primaryModelName = "gemini-flash-latest";
  const fallbackModelName = "gemini-pro";

  const getModel = (name) => {
    if (!GEMINI_KEY) return null;
    return genAI.getGenerativeModel({ 
      model: name,
      systemInstruction: systemPrompt
    }, modelOptions);
  };

  // Keep track of the working model
  const [activeModelName, setActiveModelName] = useState(primaryModelName);
  const model = getModel(activeModelName);

  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [chatMessages, isTyping]);

  const handleSendMessage = async (text = userInput) => {
    if (!text.trim()) return;
    
    const userMsg = { role: "user", text };
    setChatMessages(prev => [...prev, userMsg]);
    setUserInput("");
    setIsTyping(true);

    try {
      if (!model) {
        throw new Error(lang === 'fr' ? "Clé API manquante dans .env" : "API key missing in .env");
      }
      
      const chat = model.startChat({
        history: chatMessages.map(m => ({
          role: m.role === "user" ? "user" : "model",
          parts: [{ text: m.text }],
        })),
      });

      const result = await chat.sendMessage(text);
      const aiText = result.response.text();
      setChatMessages(prev => [...prev, { role: "ai", text: aiText }]);
    } catch (error) {
      console.error("Gemini Error:", error);
      
      // Automatic fallback if 404 occurs with secondary model
      if (error.message.includes('404') && activeModelName === primaryModelName) {
        console.log("Switching to fallback model...");
        setActiveModelName(fallbackModelName);
        // Retry message once with fallback
        setTimeout(() => handleSendMessage(text), 500);
        return;
      }

      const errorMsg = lang === 'fr' 
        ? `Erreur technique : ${error.message}` 
        : `Technical error: ${error.message}`;
      setChatMessages(prev => [...prev, { role: "ai", text: errorMsg }]);
    } finally {
      setIsTyping(false);
    }
  };

  const t = {
    fr: {
      nav: { projects: "Projets", about: "À propos", contact: "Contact", fit: "Je fit quel job ?" },
      hero: {
        tag: "Bachelor IA Appliquée à la Gestion d'Entreprise • Eugenia School",
        title: <>L'IA et la Data pour libérer votre <span className="italic text-terracotta font-medium">temps.</span></>,
        desc: <>Data Analyst & AI Builder. Je transforme vos données en insights actionnables et vos workflows en systèmes automatisés pour éliminer les tâches répétitives.</>,
        cta1: "Voir mes solutions",
        cta2: "Discuter d'un projet",
        gameCta: "Mener l'enquête"
      },
      bento: {
        title: "Quick Scan",
        timeTile: { label: "Rythme Alternance", value: "Sept 2026", sub: "1 sem. école / 3 sem. entreprise" },
        bizTile: { 
          label: "Data & Productivité", 
          sub: "Mon impact en entreprise", 
          desc: "Transformer la donnée en gain de temps. J'allie analyse stratégique et IA pour identifier les goulots d'étranglement et libérer vos équipes des tâches répétitives." 
        },
        builderTile: { 
          label: "Vitesse & IA", 
          sub: "Ce que je bâtis en perso", 
          desc: "Accélérer avec l'IA générative. Je développe des agents autonomes et des intégrations LLM pour décupler la vitesse d'exécution de vos processus." 
        }
      },
      audit: {
        nav: "Audit Express ⚡",
        title: "Audit d'Automatisation",
        sub: "Décrivez une tâche chronophage, je vous envoie une proposition de solution.",
        fieldTask: "Quelle tâche souhaitez-vous automatiser ?",
        fieldTaskPlaceholder: "Ex: Qualification de leads, relance de prospects, saisie de factures, résumé de réunions, tri d'emails...",
        fieldTime: "Temps passé / semaine (heures)",
        fieldEmail: "Votre email professionnel",
        cta: "Recevoir mon audit gratuit",
        success: "C'est envoyé ! Je reviens vers vous avec une analyse de faisabilité."
      },
      projects: {
        tag: "Cas d'usage",
        sectionTitle: <>Portfolio <span className="italic text-navy/70">Impact-First</span>.</>,
        sectionSub: "Sélection de solutions concrètes déployées pour des entreprises et des hackathons.",
        seeMore: "Voir les détails",
        modal: {
          pitch: "Enjeu en Entreprise",
          problem: "Le Problème",
          solution: "La Solution",
          impact: "L'Impact",
          close: "Fermer",
          demo: "Voir la démo",
          arch: "Architecture n8n",
          privacy: "Aperçu Confidentiel",
          noData: "Pourquoi pas de données ?",
          resultLabel: "Résultat",
          roleLabel: "Poste occupé",
          sectorLabel: "Secteur",
          githubLink: "GitHub du Projet",
          externalLink: "Voir le Projet"
        }
      },
      recruiter: {
        filterLabel: "Filtrer par besoin :",
        all: "Tous les projets",
        roles: {
          automation: "IA & Automation",
          data: "Data & BI",
          pm: "Product & Dev IA"
        }
      },
      faq: {
        title: "Questions en Entreprise",
        sub: "Problématiques concrètes résolues dans ce portfolio.",
        q1: "Comment traiter des volumes de données ?",
        q2: "Comment automatiser ma prospection ?",
        q3: "Comment libérer du temps opérationnel ?",
        q4: "Comment sécuriser mes flux ?"
      },
      contact: {
        title: "Démarrons quelque chose d'incroyable",
        sub: "Analysons vos processus pour identifier où l'IA peut vous faire gagner des jours de travail.",
        placeholder: "Posez votre question ici...",
        send: "Lancer la discussion",
        chat: {
          title: "Assistant IA - Antoine",
          status: "En ligne",
          welcome: <>Bonjour ! 👋 Je suis l'assistant virtuel d'Antoine.<br/><br/>Antoine est actuellement à la recherche d'une <strong>alternance stimulante pour Septembre 2026</strong>. Si vous avez des enjeux d'automatisation, d'optimisation de workflows ou d'intégration d'IA dans vos processus métier, c'est exactement son domaine d'expertise !<br/><br/>Comment puis-je vous aider aujourd'hui ?</>,
          suggestions: ['Voir son CV complet', 'Réserver un appel (15 min)', 'Parler d\'un projet']
        }
      },
      education: {
        title: "Formation d'Excellence",
        school: "Eugenia School (Groupe Albert School)",
        program: "Bachelor IA Appliquée à la Gestion d'Entreprise",
        learnMore: "Découvrir le programme"
      }
    },
    en: {
      nav: { projects: "Projects", about: "About", contact: "Contact", fit: "Which job do I fit?" },
      hero: {
        tag: "Bachelor IA Applied to Business Management • Eugenia School",
        title: <>AI and Data to reclaim your <span className="italic text-terracotta font-medium">time.</span></>,
        desc: <>Data Analyst & AI Builder. I transform your data into actionable insights and your workflows into automated systems to eliminate repetitive tasks.</>,
        cta1: "Explore solutions",
        cta2: "Discuss a project"
      },
      bento: {
        title: "Quick Scan",
        timeTile: { label: "Apprenticeship Rhythm", value: "Sept 2026", sub: "1 week school / 3 weeks company" },
        bizTile: { 
          label: "Data & Productivity", 
          sub: "Strategic impact for you", 
          desc: "Transforming data into time savings. I combine strategic analysis and AI to identify bottlenecks and free your teams from repetitive tasks." 
        },
        builderTile: { 
          label: "Speed & AI", 
          sub: "What I build personally", 
          desc: "Accelerating with Generative AI. I build autonomous agents and LLM integrations to multiply the execution speed of your processes." 
        }
      },
      audit: {
        nav: "Quick Audit ⚡",
        title: "Automation Audit",
        sub: "Describe a time-consuming task, I'll send you a solution proposal.",
        fieldTask: "What task would you like to automate?",
        fieldTaskPlaceholder: "Ex: Lead qualification, prospect follow-ups, invoice entry, meeting summaries, email sorting...",
        fieldTime: "Time spent / week (hours)",
        fieldEmail: "Professional email",
        cta: "Get my free audit",
        success: "Sent! I'll get back to you with a feasibility analysis soon."
      },
      projects: {
        tag: "Case Studies",
        sectionTitle: <>Impact-First <span className="italic text-navy/70">Portfolio</span>.</>,
        sectionSub: "Selection of concrete solutions deployed for companies and hackathons.",
        seeMore: "View details",
        modal: {
          pitch: "Corporate Stakes",
          problem: "The Problem",
          solution: "The Solution",
          impact: "The Impact",
          close: "Close",
          demo: "Watch Demo",
          arch: "n8n Architecture",
          privacy: "Confidential Overview",
          noData: "Why no real data?",
          resultLabel: "Result",
          roleLabel: "Role",
          sectorLabel: "Sector",
          githubLink: "Project GitHub",
          externalLink: "See Project"
        }
      },
      recruiter: {
        filterLabel: "Filter by need:",
        all: "All Projects",
        roles: {
          automation: "AI & Automation",
          data: "Data & BI",
          pm: "Product & AI Dev"
        }
      },
      faq: {
        title: "Enterprise Challenges",
        sub: "How my projects address real business issues.",
        q1: "How to process massive data volumes?",
        q2: "How to automate lead generation?",
        q3: "How to free up operational time?",
        q4: "How to secure financial workflows?"
      },
      contact: {
        title: "Let's start something amazing",
        sub: "Let's analyze your processes to identify where AI can save you days of work.",
        placeholder: "Ask your question here...",
        send: "Start discussion",
        chat: {
          title: "AI Assistant - Antoine",
          status: "Online",
          welcome: <>Hello! 👋 I'm Antoine's virtual assistant.<br/><br/>Antoine is currently looking for a <strong>challenging apprenticeship starting September 2026</strong>. If you have automation, workflow optimization, or AI integration needs, that's exactly his expertise!<br/><br/>How can I help you today?</>,
          suggestions: ['View full CV', 'Book a 15-min call', 'Discuss a project']
        }
      },
      education: {
        title: "Excellence in Education",
        school: "Eugenia School (Albert School Group)",
        program: "Bachelor AI Applied to Corporate Strategy",
        learnMore: "Discover the program"
      }
    }
  };

  const content = t[lang];

  const projects = [
    {
      id: 1,
      title: { fr: "Optimisation IKORY", en: "IKORY Optimization" },
      tagline: { fr: "Workflows IA pour l'immobilier", en: "AI Workflows for Real Estate" },
      result: { fr: "-4h de travail/jour", en: "-4h work/day" },
      resultType: "time",
      jobRole: "automation",
      sector: { fr: "Immobilier", en: "Real Estate" },
      desc: { 
        fr: "Analyse immobilière automatisée de plusieurs heures à moins de 5 minutes.", 
        en: "Automated real estate analysis reduced from hours to under 5 minutes." 
      },
      problem: { 
        fr: "Les analystes passaient des heures à traiter manuellement des données pour plus de 150 biens immobiliers, créant un goulot d'étranglement majeur.", 
        en: "Analysts spent hours manually processing data for 150+ properties, creating a major operational bottleneck." 
      },
      solution: { 
        fr: "Mise en place de workflows complexes via n8n, couplés à des agents IA capables d'analyser et synthétiser les données de 150+ biens en parallèle.", 
        en: "Implemented complex workflows via n8n, paired with AI agents capable of analyzing and synthesizing data for 150+ properties in parallel." 
      },
      impact: { 
        fr: "Réduction du temps d'analyse de plusieurs heures à moins de 5 minutes. Gain de productivité massif et élimination des erreurs humaines.", 
        en: "Reduced analysis time from hours to under 5 minutes. Massive productivity gain and elimination of human errors." 
      },
      pitch: { 
        fr: "Convaincre la direction du ROI de l'automatisation face à la résistance au changement des processus historiques.", 
        en: "Persuading management of automation ROI in the face of resistance to changing historical processes." 
      },
      link: "#",
      color: "bg-navy",
      video: "/Estimia_ikory.mp4",
      image: "/n8n_ikory.png",
      logos: ["/logo/ikory%20logo.png", "/logo/N8n-logo-new.svg.png"]
    },
    {
      id: 2,
      title: { fr: "Hackathon 3M", en: "3M Hackathon" },
      tagline: { fr: "Automatisation de leads", en: "Lead Automation" },
      result: { fr: "Finaliste 🏆", en: "Finalist 🏆" },
      resultType: "award",
      jobRole: "pm",
      sector: { fr: "Marketing Digital", en: "Digital Marketing" },
      desc: { 
        fr: "Création d'un système d'automatisation de leads pour Malt via Mistral AI.", 
        en: "Designed a lead automation system for Malt using Mistral AI." 
      },
      problem: { 
        fr: "La qualification et l’engagement des leads sur la plateforme Malt prenaient trop de temps et manquaient de personnalisation à l’échelle.", 
        en: "Qualifying and engaging leads on the Malt platform was time-consuming and lacked scaleable personalization." 
      },
      solution: { 
        fr: "Développement d’un agent conversationnel et d’un pipeline d’automatisation via Make.com intégrant le LLM français Mistral AI pour répondre et qualifier automatiquement de nouveaux leads.", 
        en: "Developed a conversational agent and automation pipeline via Make.com integrating Mistral AI to automatically respond to and qualify new leads." 
      },
      impact: { 
        fr: "Sélectionné comme Finaliste du Hackathon. Conversion et réactivité des réponses améliorées drastiquement.", 
        en: "Selected as Hackathon Finalist. Drastically improved conversion rates and response times." 
      },
      pitch: { 
        fr: "Synthétiser une solution technique complexe en un pitch impactant devant un jury de directions générales.", 
        en: "Synthesizing a complex technical solution into an impactful pitch for executive boards." 
      },
      link: "#",
      color: "bg-terracotta/90",
      logos: ["/logo/malt_logo_3M2.png", "/logo/Mistral-AI-Logo3M3.jpg", "/logo/Make-com-Logo_3M1.jpg"]
    },
    {
      id: 3,
      title: { fr: "Dashboard Carrefour", en: "Carrefour Dashboard" },
      tagline: { fr: "Optimisation de marges", en: "Margin Optimization" },
      result: { fr: "+12% Visibilité", en: "+12% Visibility" },
      resultType: "metric",
      jobRole: "data",
      sector: { fr: "Retail / Grande Distribution", en: "Retail" },
      desc: { 
        fr: "Dashboard Looker pour l'optimisation des marges fournisseurs.", 
        en: "Looker Dashboard for supplier margin optimization." 
      },
      problem: { 
        fr: "Manque de visibilité claire et en temps réel sur la performance et les marges par fournisseur, complexifiant les négociations.", 
        en: "Lack of clear, real-time visibility into supplier performance and margins, complicating negotiations." 
      },
      solution: { 
        fr: "Création d’un Dashboard Looker interactif consolidant les données complexes pour offrir une vue macro et micro de la rentabilité fournisseur.", 
        en: "Created an interactive Looker Dashboard consolidating complex data to provide macro and micro views of supplier profitability." 
      },
      impact: { 
        fr: "Facilitation des décisions stratégiques avec un accès instantané aux métriques clés d'optimisation des marges.", 
        en: "Facilitated strategic decisions with instant access to key metrics for margin optimization." 
      },
      pitch: { 
        fr: "Démocratiser l'accès à la donnée complexe pour des acheteurs non-techniques afin de faciliter les négociations.", 
        en: "Democratizing access to complex data for non-technical buyers to facilitate negotiations." 
      },
      link: "#",
      looker: "https://lookerstudio.google.com/embed/reporting/e87ceb8c-7107-4c9e-abdd-ddaed2d35a55/page/nkgIF",
      color: "bg-navy/80",
      logos: ["/logo/carrefour_logo.gif"]
    },
    {
      id: 4,
      title: { fr: "Dashboard LVMH", en: "LVMH Dashboard" },
      tagline: { fr: "Intelligence client via IA", en: "AI Client Intelligence" },
      result: { fr: "Confidentiel 🔒", en: "Confidential 🔒" },
      resultType: "metric",
      jobRole: "pm",
      sector: { fr: "Luxe", en: "Luxury" },
      desc: { 
        fr: "Système d’intelligence assisté par IA pour la structuration de données de vente.", 
        en: "AI-assisted intelligence system for sales data structuring." 
      },
      problem: { 
        fr: "Nécessité de transformer des insights clients informels en données exploitables pour la stratégie de marque.", 
        en: "Need to transform informal client insights into actionable data for brand strategy." 
      },
      solution: { 
        fr: "Pipeline d’IA propriétaire traitant les retours terrain pour extraire des tendances de consommation.", 
        en: "Proprietary AI pipeline processing field feedback to extract consumption trends." 
      },
      impact: { 
        fr: "Optimisation de la connaissance client et aide à la décision stratégique pour les équipes retail.", 
        en: "Optimized client knowledge and strategic decision support for retail teams." 
      },
      pitch: { 
        fr: "Garantir une confidentialité absolue (Luxe) tout en extrayant des signaux faibles stratégiques pour la marque.", 
        en: "Ensuring absolute confidentiality (Luxury) while extracting strategic weak signals for the brand." 
      },
      link: "https://github.com/antoineMllt1/lvmh-dashboard",
      image: "/LVMH_1.png",
      video: "/lvmh_demo.mp4",
      privacyNotice: { 
        fr: "En raison des politiques de confidentialité et de protection des données (GDPR/Privacy), aucune donnée réelle ou interface spécifique contenant des informations sensibles ne peut être exposée publiquement pour ce projet.", 
        en: "Due to privacy and data protection policies (GDPR/Privacy), no real data or specific interfaces containing sensitive information can be publicly disclosed for this project." 
      },
      noDataExplanation: {
        fr: "Les captures d'écran ci-dessus utilisent des données de démonstration anonymisées pour illustrer les fonctionnalités sans compromettre les informations réelles de l'entreprise.",
        en: "The screenshots above use anonymized demonstration data to illustrate features without compromising actual company information."
      },
      color: "bg-navy",
      logos: ["/logo/lvmh_logo.png"]
    },
    {
      id: 8,
      title: { fr: "British Airways Analysis", en: "British Airways Analysis" },
      tagline: { fr: "Showcase Dataviz & Stratégie", en: "Dataviz & Strategy Showcase" },
      result: { fr: "Audit Complet", en: "Full Audit" },
      resultType: "metric",
      jobRole: "data",
      sector: { fr: "Aéronautique", en: "Aviation" },
      desc: { 
        fr: "Analyse approfondie de données aéronautiques pour optimiser les insights opérationnels.", 
        en: "In-depth analysis of aeronautical data to optimize operational insights." 
      },
      problem: { 
        fr: "Extraire des tendances significatives à partir d'un volume massif de rapports de vols et de feedback passagers non structurés.", 
        en: "Extracting meaningful trends from a massive volume of flight reports and unstructured passenger feedback." 
      },
      solution: { 
        fr: "Modélisation de données complexe et création d’un dashboard interactif Looker Studio pour visualiser les KPIs critiques.", 
        en: "Complex data modeling and creation of an interactive Looker Studio dashboard to visualize critical KPIs." 
      },
      impact: { 
        fr: "Démonstration d’une maîtrise complète de la chaîne de valeur de la donnée : de l’extraction à la visualisation stratégique.", 
        en: "Demonstrated complete mastery of the data value chain: from extraction to strategic visualization." 
      },
      pitch: { 
        fr: "Transformer une masse de données brutes en un audit stratégique clair orienté vers l'aide à la décision.", 
        en: "Transforming a mass of raw data into a clear strategic audit oriented towards decision support." 
      },
      link: "#",
      looker: "https://lookerstudio.google.com/embed/reporting/7ea719f7-6de6-4841-94b1-0cb21f03153a/page/dI8bE",
      color: "bg-navy",
      logos: ["/logo/british_airways_logo.svg"]
    },
    {
      id: 5,
      title: { fr: "Three Pillars Capital", en: "Three Pillars Capital" },
      tagline: { fr: "Plateforme Hedge Fund", en: "Hedge Fund Platform" },
      result: { fr: "Application Production", en: "Production App" },
      resultType: "metric",
      jobRole: "pm",
      sector: { fr: "Finance / Gestion d'actifs", en: "Finance" },
      desc: { 
        fr: "Application sécurisée full-stack pour analyser et gérer des portefeuilles de trading étudiants.", 
        en: "Secure full-stack application to analyze and manage student trading portfolios." 
      },
      problem: { 
        fr: "Le suivi de métriques complexes, du journal de trading et des KPIs de plusieurs étudiants exigeait un outil centralisé et très sécurisé.", 
        en: "Tracking complex metrics and trading logs for multiple students required a centralized and highly secure tool." 
      },
      solution: { 
        fr: "Conception complète d’un dashboard Next.js avec Supabase et Row Level Security (RLS) pour isoler strictement les portefeuilles des analystes.", 
        en: "Complete design of a Next.js dashboard with Supabase and Row Level Security (RLS) to strictly isolate analyst portfolios." 
      },
      impact: { 
        fr: "Lancement d’une plateforme robuste (production-grade) centralisant le suivi et offrant une UI d’analyse avec Recharts.", 
        en: "Launched a robust (production-grade) platform centralizing tracking and offering an analytics UI with Recharts." 
      },
      pitch: { 
        fr: "Développer une interface intuitive pour rendre accessible le suivi de KPIs financiers complexes.", 
        en: "Developing an intuitive interface to make tracking complex financial KPIs accessible." 
      },
      link: "https://github.com/antoineMllt1/ant-s-hedgefund",
      video: "/simu_hedgefund.mp4",
      color: "bg-terracotta"
    },
    {
      id: 6,
      title: { fr: "Simulateur Assurance Vie", en: "Life Insurance Simulator" },
      tagline: { fr: "Planification financière IA", en: "AI Financial Planning" },
      result: { fr: "Précision 99%", en: "99% Accuracy" },
      resultType: "metric",
      jobRole: "pm",
      sector: { fr: "Assurances / Fintech", en: "Insurance / Fintech" },
      desc: { 
        fr: "Outil interactif de simulation de placements financiers avec projection de rendement.", 
        en: "Interactive tool for financial investment simulation with yield projections." 
      },
      problem: { 
        fr: "La complexité des produits d’assurance vie rend la projection de gains future illisibles pour les clients non-experts.", 
        en: "The complexity of life insurance products makes future earnings projections unreadable for non-expert clients." 
      },
      solution: { 
        fr: "Algorithme de calcul dynamique avec interface utilisateur simplifiée et visualisations claires des courbes de croissance.", 
        en: "Dynamic calculation algorithm with simplified UI and clear growth curve visualizations." 
      },
      impact: { 
        fr: "Amélioration de la compréhension client et aide à la décision pour les placements long terme.", 
        en: "Improved client understanding and decision support for long-term investments." 
      },
      pitch: { 
        fr: "Simplifier l'expérience utilisateur pour lever les freins à la décision sur des produits financiers complexes.", 
        en: "Simplifying the user experience to remove decision-making barriers for complex financial products." 
      },
      link: "#",
      video: "/simu-assurancevie.mp4",
      color: "bg-navy/90"
    },
    {
      id: 7,
      title: { fr: "Devis Traiteur Auto", en: "Auto Catering Quote" },
      tagline: { fr: "Automatisation commerciale", en: "Sales Automation" },
      result: { fr: "-95% délai devis", en: "-95% quote time" },
      resultType: "time",
      jobRole: "automation",
      sector: { fr: "Services / Gastronomie", en: "Services / Catering" },
      desc: { 
        fr: "Système de génération automatique de devis pour services de traiteur.", 
        en: "Automatic quote generation system for catering services." 
      },
      problem: { 
        fr: "La création manuelle de devis prenait plusieurs heures par jour, retardant la signature des contrats.", 
        en: "Manual quote creation took several hours daily, delaying contract signatures." 
      },
      solution: { 
        fr: "Interface intuitive de sélection d’options générant instantanément un PDF de devis précis basé sur la logique métier.", 
        en: "Intuitive option selection interface instantly generating accurate PDF quotes based on business logic." 
      },
      impact: { 
        fr: "Passage de 24h à 0s pour la réception d'un devis. Augmentation immédiate du taux de conversion.", 
        en: "Quote turnaround dropped from 24h to 0s. Immediate increase in conversion rates." 
      },
      pitch: { 
        fr: "Automatiser la partie la plus chronophage du cycle de vente pour se concentrer sur la relation client.", 
        en: "Automating the most time-consuming part of the sales cycle to focus on customer relationships." 
      },
      link: "#",
      video: "/simulateur_devis_traiteur.mp4",
      color: "bg-terracotta/80"
    }
  ];

  const [activeMedia, setActiveMedia] = useState('video');

  useEffect(() => {
    if (selectedProject) {
      if (selectedProject.looker) setActiveMedia('looker');
      else if (selectedProject.video) setActiveMedia('video');
      else if (selectedProject.image) setActiveMedia('image');
    }
  }, [selectedProject]);

  const [selectedRole, setSelectedRole] = useState('');
  const projectsRef = React.useRef(null);
  const contactRef = React.useRef(null);
  const finalContactRef = React.useRef(null);
  const recruiterRef = React.useRef(null);
  const faqRef = React.useRef(null);

  const scrollToSection = (ref) => {
    ref.current?.scrollIntoView({ behavior: 'smooth' });
  };

  if (isGameMode) {
    return (
      <div className="min-h-screen bg-void font-sans text-gray-200 selection:bg-gold/30 selection:text-gold">
        {/* Subtle scan lines */}
        <div className="scanline" />
        <div className="noise" />

        {/* Intro sequence */}
        <AnimatePresence>
          {showGameIntro && (
            <IntroSequence content={gameContent.intro} onComplete={handleIntroComplete} />
          )}
        </AnimatePresence>

        <DossierHeader 
          content={gameContent.header}
          lang={lang} 
          setLang={setLang} 
          clearanceLevel={gameState.clearanceLevel}
          clearanceLabels={gameState.clearanceLabels}
          declassifiedCount={gameState.declassifiedCases.size}
          totalCases={gameState.totalCases}
          onLangSwitch={gameState.recordLangSwitch}
          onExit={() => setIsGameMode(false)} 
        />

        <main className="pt-20 pb-12 px-4 md:px-6 max-w-7xl mx-auto space-y-12">
          {/* Hero Classified */}
          <HeroClassified 
            content={gameContent.hero} 
            clearanceLevel={gameState.clearanceLevel}
          />

          {/* Intel Stats */}
          <IntelProgress 
            content={gameContent.intel}
            intelPercent={gameState.intelPercent}
            declassifiedCount={gameState.declassifiedCases.size}
            totalCases={gameState.totalCases}
            watchedVideos={gameState.watchedVideos.size}
            clickedGithub={gameState.clickedGithub.size}
            visitedContact={gameState.visitedContact}
            switchedLang={gameState.switchedLang}
          />

          {/* Case Board (Projects) */}
          <CaseBoard 
            projects={gameProjects} 
            lang={lang}
            content={gameContent.cases}
            declassifiedCases={gameState.declassifiedCases}
            onSelectCase={handleSelectCase}
            casesRef={casesRef}
          />

          {/* Profile Dossier (About) */}
          <ProfileDossier 
            content={gameContent.profile} 
            isUnlocked={gameState.clearanceLevel >= 3}
          />

          {/* Secure Contact (Contact) */}
          <ContactTerminal 
            content={gameContent.contact} 
            contactRef={contactRef}
            onContactVisit={gameState.recordContactVisit}
          />
        </main>

        {/* Modals & Overlays */}
        <AnimatePresence>
          {selectedGameProject && (
            <CaseModal 
              project={selectedGameProject} 
              onClose={() => setSelectedGameProject(null)} 
              lang={lang}
              content={gameContent.modal}
              onVideoWatch={gameState.recordVideoWatch}
              onGithubClick={gameState.recordGithubClick}
            />
          )}
        </AnimatePresence>

        <AchievementToast 
          achievement={gameState.achievementQueue[0]} 
          lang={lang}
          title={gameContent.achievements.title}
          onDismiss={gameState.dismissAchievement}
        />

        <footer className="mt-20 py-8 border-t border-gold/10 text-center font-mono text-[10px] text-gold/40 tracking-widest uppercase">
          {gameContent.footer.secure}
        </footer>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-cream font-sans text-navy">
      {/* Sticky Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1.5 bg-terracotta origin-left z-50 rounded-r-full"
        style={{ scaleX }}
      />

      {/* Header */}
      <header className="fixed top-0 w-full glass-panel z-40 transition-all duration-300">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="font-serif text-2xl font-bold tracking-tight text-navy">
            Antoine Millot<span className="text-terracotta">.</span>
          </div>
          <div className="flex items-center gap-4">
            {/* Mobile Recruiter Button */}
            <button 
              onClick={() => scrollToSection(projectsRef)} 
              className="xl:hidden flex items-center gap-1.5 text-terracotta font-bold text-xs bg-terracotta/5 px-3 py-1.5 rounded-full border border-terracotta/10"
            >
              <Briefcase className="w-3.5 h-3.5" />
              {lang === 'fr' ? 'Filtres' : 'Filters'}
            </button>

            {/* Language Switcher Moved Outside */}
            <div className="flex items-center gap-3 bg-navy/5 px-2 py-1 rounded-full border border-navy/10 scale-90 sm:scale-100">
              <div 
                className="relative flex items-center bg-white border border-navy/10 rounded-full p-1 cursor-pointer w-16 h-7 select-none"
                onClick={() => setLang(lang === 'fr' ? 'en' : 'fr')}
              >
                <div className="flex w-full justify-between px-1.5 z-0 font-bold text-[8px]">
                  <span className={lang === 'fr' ? 'text-white' : 'text-navy/30'}>FR</span>
                  <span className={lang === 'en' ? 'text-white' : 'text-navy/30'}>EN</span>
                </div>
                <motion.div 
                  className="absolute bg-terracotta rounded-full h-5 w-7 z-10 flex items-center justify-center shadow-md"
                  animate={{ x: lang === 'en' ? 28 : 2 }}
                  transition={{ type: "spring", stiffness: 500, damping: 30 }}
                >
                  <span className="text-white font-bold text-[8px]">
                    {lang === 'fr' ? 'FR' : 'EN'}
                  </span>
                </motion.div>
              </div>
            </div>

            <nav className="hidden xl:flex items-center gap-5 text-[13px] font-medium">
              <button 
                onClick={handleStartGame}
                className="flex items-center gap-2 bg-navy text-white px-4 py-2 rounded-full hover:bg-terracotta transition-all group"
              >
                <Search className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                {content.hero.gameCta}
              </button>
              <button onClick={() => scrollToSection(projectsRef)} className="font-bold text-terracotta hover:text-navy transition-colors whitespace-nowrap flex items-center gap-1.5">
                <span className="relative flex h-2 w-2">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-terracotta opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-terracotta"></span>
                </span>
                {lang === 'fr' ? 'Filtres Jobs' : 'Job Filters'}
              </button>
              <button onClick={() => scrollToSection(projectsRef)} className="hover:text-terracotta transition-colors whitespace-nowrap">{content.nav.projects}</button>
              <button onClick={() => scrollToSection(finalContactRef)} className="hover:text-terracotta transition-colors whitespace-nowrap">{content.nav.contact}</button>
              <button onClick={() => scrollToSection(contactRef)} className="hover:text-terracotta transition-colors whitespace-nowrap">{content.nav.about}</button>
              <button 
                onClick={() => scrollToSection(contactRef)} 
                className="bg-terracotta text-white px-3 py-1.5 rounded-full font-medium hover:bg-navy transition-all scale-95 whitespace-nowrap"
              >
                {content.audit.nav}
              </button>
            </nav>
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-20 pb-10 px-6 max-w-7xl mx-auto min-h-[70vh] flex flex-col justify-center relative overflow-hidden">
        <div className="absolute top-1/4 right-10 w-96 h-96 bg-terracotta/10 rounded-full blur-[100px] -z-10 opacity-50"></div>
        <div className="absolute bottom-1/4 left-10 w-72 h-72 bg-navy/10 rounded-full blur-[100px] -z-10 opacity-50"></div>
        
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
          <motion.div 
            initial="hidden" 
            animate="visible" 
            variants={staggerContainer}
            className="text-left"
          >
            <motion.h1 variants={fadeInUp} className="font-serif text-4xl md:text-6xl lg:text-[4.5rem] font-bold leading-[1.1] tracking-tight mb-6">
              {content.hero.title}
            </motion.h1>
            
            <motion.p variants={fadeInUp} className="text-lg md:text-xl text-navy/70 leading-relaxed mb-8 max-w-xl font-light">
              {content.hero.desc}
            </motion.p>
            
            <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-4">
              <button 
                onClick={handleStartGame}
                className="group flex items-center justify-center gap-2 bg-navy text-white px-7 py-3.5 rounded-full font-medium text-base hover:bg-terracotta transition-all hover:shadow-[0_15px_30px_rgba(10,25,47,0.3)] hover:-translate-y-1"
              >
                <Search className="w-4 h-4 group-hover:rotate-12 transition-transform" />
                {content.hero.gameCta}
              </button>
              <button 
                onClick={() => scrollToSection(projectsRef)}
                className="group flex items-center justify-center gap-2 bg-terracotta text-white px-7 py-3.5 rounded-full font-medium text-base hover:bg-[#C25A3D] transition-all hover:shadow-[0_15px_30px_rgba(216,112,80,0.3)] hover:-translate-y-1"
              >
                {content.hero.cta1}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
              </button>
              <button 
                onClick={() => scrollToSection(contactRef)}
                className="flex items-center justify-center gap-2 bg-white text-navy border border-navy/20 px-7 py-3.5 rounded-full font-medium text-base hover:border-navy/50 transition-all hover:shadow-lg hover:-translate-y-1"
              >
                {content.hero.cta2}
              </button>
            </motion.div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, scale: 0.8 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, ease: "easeOut" }}
            className="relative hidden lg:block"
          >
            <div className="relative z-10 rounded-[2.5rem] overflow-hidden border-4 border-white shadow-2xl aspect-square max-w-[280px] mx-auto rotate-1 hover:rotate-0 transition-all duration-500">
              <img 
                src="/photo_antoine.jpeg" 
                alt="Antoine Millot" 
                className="w-full h-full object-cover grayscale hover:grayscale-0 transition-all duration-700 hover:scale-105"
              />
            </div>
            {/* Decoration */}
            <div className="absolute -bottom-3 -left-3 w-16 h-16 bg-terracotta rounded-3xl -z-10 rotate-12 opacity-40"></div>
          </motion.div>
        </div>
      </section>



      {/* Availability Floating Badge */}
      <motion.div 
        initial={{ y: 100, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 2, duration: 1 }}
        className="fixed bottom-8 left-8 z-50 pointer-events-none"
      >
        <div className="bg-white/90 backdrop-blur-md border border-navy/5 p-4 rounded-2xl shadow-2xl flex items-center gap-4 pointer-events-auto hover:-translate-y-1 transition-transform group cursor-pointer" onClick={() => scrollToSection(contactRef)}>
          <div className="relative">
            <div className="w-10 h-10 rounded-full bg-navy/5 flex items-center justify-center">
              <span className="text-xl">🚀</span>
            </div>
            <div className="absolute -top-1 -right-1 w-3 h-3 bg-green-500 rounded-full border-2 border-white animate-pulse"></div>
          </div>
          <div>
            <p className="text-[10px] uppercase font-bold tracking-widest text-navy/40 leading-none mb-1">Status</p>
            <p className="text-xs font-bold text-navy whitespace-nowrap">Disponibilité : Sept 2026</p>
          </div>
        </div>
      </motion.div>

      {/* Quick Scan / Bento Grid */}
      <section className="py-12 bg-white/50 border-y border-navy/5">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {/* Availability */}
            <motion.div variants={fadeInUp} className="bg-white p-8 rounded-3xl shadow-sm border border-navy/5 hover:shadow-md transition-shadow group flex flex-col justify-center text-center">
              <div className="bg-cream w-12 h-12 rounded-2xl flex items-center justify-center mb-6 mx-auto group-hover:scale-110 transition-transform">
                <Calendar className="text-navy w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold mb-1">{content.bento.timeTile.value}</h3>
              <p className="text-navy/40 text-[10px] uppercase font-bold tracking-widest mb-2">{content.bento.timeTile.label}</p>
              <p className="text-navy/60 text-sm leading-tight">{content.bento.timeTile.sub}</p>
            </motion.div>

            {/* Business Stack */}
            <motion.div variants={fadeInUp} className="bg-white p-8 rounded-3xl shadow-sm border border-navy/5 hover:shadow-md transition-shadow group lg:col-span-3 flex flex-col md:flex-row gap-8 items-center">
              <div className="bg-cream w-16 h-16 rounded-2xl flex items-center justify-center shrink-0 group-hover:rotate-3 transition-transform">
                <Briefcase className="text-navy w-8 h-8" />
              </div>
              <div className="text-center md:text-left">
                <h3 className="font-serif text-2xl font-bold mb-2">{content.bento.bizTile.label}</h3>
                <p className="text-navy/40 text-[10px] uppercase font-bold tracking-widest mb-3">{content.bento.bizTile.sub}</p>
                <p className="text-navy/70 text-sm leading-relaxed max-w-xl">{content.bento.bizTile.desc}</p>
              </div>
            </motion.div>

            {/* Builder Stack */}
            <motion.div variants={fadeInUp} className="bg-navy text-white p-8 rounded-3xl shadow-lg relative overflow-hidden group lg:col-span-4 md:col-span-2 flex flex-col md:flex-row gap-8 items-center">
              <div className="absolute right-0 top-0 opacity-5 group-hover:scale-110 transition-transform">
                <Wrench className="w-48 h-48" />
              </div>
              <div className="bg-white/10 w-16 h-16 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/20 shrink-0 relative z-10">
                <Wrench className="text-white w-8 h-8" />
              </div>
              <div className="relative z-10 text-center md:text-left">
                <h3 className="font-serif text-2xl font-bold mb-2">{content.bento.builderTile.label}</h3>
                <p className="text-white/40 text-[10px] uppercase font-bold tracking-widest mb-3">{content.bento.builderTile.sub}</p>
                <p className="text-white/70 text-sm leading-relaxed max-w-xl">{content.bento.builderTile.desc}</p>
              </div>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <section ref={projectsRef} className="py-24 px-6 max-w-7xl mx-auto scroll-mt-20">
        <div className="mb-12 flex flex-col md:flex-row md:items-end justify-between gap-6">
          <div>
            <motion.span 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-terracotta font-semibold tracking-wider uppercase text-sm mb-3 block"
            >
              {content.projects.tag}
            </motion.span>
            <motion.h2 
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: 0.1 }}
              className="font-serif text-4xl md:text-5xl font-bold"
            >
              {content.projects.sectionTitle}
            </motion.h2>
          </div>

          <motion.div 
            initial={{ opacity: 0, x: 20 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="flex flex-wrap items-center gap-3 bg-navy/5 p-2 rounded-2xl border border-navy/10"
          >
            <span className="text-[10px] uppercase font-bold text-navy/40 px-3">{content.recruiter.filterLabel}</span>
            <button 
              onClick={() => setSelectedRole('')}
              className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${!selectedRole ? 'bg-navy text-white shadow-lg' : 'hover:bg-navy/10 text-navy/60'}`}
            >
              {content.recruiter.all}
            </button>
            {Object.entries(content.recruiter.roles).map(([key, value]) => (
              <button 
                key={key}
                onClick={() => setSelectedRole(key)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all ${selectedRole === key ? 'bg-terracotta text-white shadow-lg' : 'hover:bg-navy/10 text-navy/60'}`}
              >
                {value}
              </button>
            ))}
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {[...projects].sort((a, b) => {
            if (selectedRole) {
              if (a.jobRole === selectedRole && b.jobRole !== selectedRole) return -1;
              if (a.jobRole !== selectedRole && b.jobRole === selectedRole) return 1;
            }
            return 0;
          }).map((project, index) => (
            <motion.div 
              layout
              key={project.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className={`bg-white rounded-[2rem] p-2 transition-all duration-500 group flex flex-col border ${selectedRole && project.jobRole === selectedRole ? 'border-terracotta/30 shadow-[0_20px_40px_-15px_rgba(216,112,80,0.15)] ring-2 ring-terracotta/5' : 'border-navy/5'}`}
            >
              <div className={`h-48 rounded-[1.5rem] ${project.color} relative overflow-hidden flex flex-col justify-end p-6`}>
                <div className="absolute top-4 left-4 right-4 flex justify-between items-start pointer-events-none">
                  <div className="flex gap-2">
                    {project.logos && project.logos.map((logo, i) => (
                      <div key={i} className="bg-white/95 backdrop-blur-sm p-1.5 rounded-lg h-9 flex items-center justify-center min-w-[2.2rem] shadow-sm">
                        {logo.includes('.') ? (
                          <img src={logo} alt="Brand" className="h-full w-auto object-contain" />
                        ) : (
                          <span className="font-serif font-black text-navy text-[10px] tracking-tighter leading-none">{logo}</span>
                        )}
                      </div>
                    ))}
                  </div>
                  <div className="bg-white/20 backdrop-blur-md text-white border border-white/30 px-3 py-1.5 rounded-full text-[10px] font-bold shadow-sm flex items-center gap-1.5 ml-auto">
                    {project.resultType === 'time' && <Calendar className="w-3 h-3" />}
                    {project.resultType === 'award' && <Trophy className="w-3 h-3" />}
                    {project.resultType === 'metric' && <ChevronRight className="w-3 h-3" />}
                    {project.result[lang]}
                  </div>
                </div>
                
                {/* Loom Placeholder text overlay */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-navy/40 backdrop-blur-sm z-10 cursor-pointer" onClick={() => setSelectedProject(project)}>
                  <span className="bg-white text-navy px-4 py-2 rounded-full font-medium flex items-center gap-2">
                    <ExternalLink className="w-4 h-4" /> {content.projects.seeMore}
                  </span>
                </div>
                
                <h3 className="font-serif text-2xl font-bold text-white relative z-0">{project.title[lang]}</h3>
                <p className="text-white/80 text-sm mt-1 relative z-0">{project.tagline[lang]}</p>
              </div>
              
              <div className="p-6 flex flex-col flex-grow">
                <div className="flex gap-2 mb-4 flex-wrap">
                  <span className="text-[10px] uppercase font-bold tracking-widest bg-navy/5 text-navy/60 px-2 py-1 rounded-md">
                    {project.sector[lang]}
                  </span>
                </div>
                <p className="text-navy/70 text-sm mb-6 flex-grow">{project.desc[lang]}</p>
                <button 
                  onClick={() => setSelectedProject(project)}
                  className="w-full py-3 bg-navy/5 text-navy font-medium rounded-xl hover:bg-navy/10 transition-colors flex items-center justify-center gap-2"
                >
                  {content.projects.seeMore}
                  <ChevronRight className="w-4 h-4" />
                </button>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Education */}
      <section className="py-20 bg-navy text-white">
        <div className="max-w-6xl mx-auto px-6 text-center">
          <motion.h2 
            className="font-serif text-3xl md:text-4xl font-bold mb-12"
          >
            {content.education.title}
          </motion.h2>
          <motion.div 
            initial={{ opacity: 0, scale: 0.95 }}
            whileInView={{ opacity: 1, scale: 1 }}
            viewport={{ once: true }}
            className="inline-flex items-center gap-6 bg-white/10 p-2 pr-8 rounded-full border border-white/20 backdrop-blur-md"
          >
            <div className="bg-white text-navy w-16 h-16 rounded-full flex items-center justify-center text-xl font-bold shadow-lg">
              ES
            </div>
            <div className="text-left">
              <h4 className="font-bold text-lg">{content.education.school}</h4>
              <p className="text-white/70 text-sm mb-3">{content.education.program}</p>
              <a 
                href="/Brochure Eugenia School - 2025.pdf" 
                target="_blank" 
                rel="noreferrer"
                className="inline-flex items-center gap-2 text-xs font-bold uppercase tracking-widest text-terracotta hover:text-white transition-colors"
              >
                {content.education.learnMore}
                <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Floating Assistant Bubble handles the audit and chat */}

      {/* Enterprise FAQ Section */}
      <section ref={faqRef} className="py-24 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-serif text-3xl md:text-5xl font-bold text-navy mb-4">{content.faq.title}</h2>
          <p className="text-navy/60 text-lg">{content.faq.sub}</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          {[
            { q: content.faq.q1, id: 1 },
            { q: content.faq.q2, id: 2 },
            { q: content.faq.q3, id: 3 },
            { q: content.faq.q4, id: 5 }
          ].map((item, i) => (
            <motion.div
              key={i}
              whileHover={{ scale: 1.02 }}
              onClick={() => setSelectedProject(projects.find(p => p.id === item.id))}
              className="bg-cream p-8 rounded-[2rem] border border-navy/5 cursor-pointer hover:shadow-xl transition-all group flex items-start gap-6"
            >
              <div className="w-12 h-12 rounded-2xl bg-navy text-white flex shrink-0 items-center justify-center shadow-lg group-hover:bg-terracotta transition-colors">
                <ShieldQuestion className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-navy text-lg mb-2 group-hover:text-terracotta transition-colors">{item.q}</h3>
                <p className="text-navy/50 text-sm flex items-center gap-2">
                  {lang === 'fr' ? "Voir la solution apportée" : "See the implemented solution"}
                  <ArrowRight className="w-4 h-4" />
                </p>
              </div>
            </motion.div>
          ))}
        </div>
      </section>

      {/* Bottom Contact Section */}
      <section ref={finalContactRef} className="py-20 px-6 max-w-4xl mx-auto">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-navy rounded-[3rem] p-12 text-center text-white relative overflow-hidden shadow-2xl"
        >
          <div className="absolute top-0 right-0 w-64 h-64 bg-terracotta/20 rounded-full blur-[100px] -z-0"></div>
          <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/5 rounded-full blur-[80px] -z-0"></div>
          
          <div className="relative z-10">
            <h2 className="font-serif text-4xl md:text-5xl font-bold mb-6">Prêt à collaborer ?</h2>
            <p className="text-white/60 mb-12 max-w-xl mx-auto text-lg">
              {lang === 'fr' ? "Discutons de vos besoins en automatisation et en IA pour transformer vos processus dès aujourd'hui." : "Let's discuss your automation and AI needs to transform your processes today."}
            </p>
            
            <div className="flex flex-col md:flex-row gap-6 justify-center items-center">
              <a 
                href="mailto:contact@antoinemillot.com" 
                className="group flex items-center gap-4 bg-white text-navy px-8 py-4 rounded-2xl font-bold hover:bg-terracotta hover:text-white transition-all hover:-translate-y-1 shadow-lg"
              >
                <div className="w-10 h-10 rounded-full bg-navy/5 flex items-center justify-center group-hover:bg-white/20">
                  <Mail className="w-5 h-5 text-navy group-hover:text-white" />
                </div>
                contact@antoinemillot.com
              </a>
              
              <a 
                href="https://linkedin.com/in/antoine-millot" 
                target="_blank" 
                rel="noreferrer" 
                className="group flex items-center gap-4 bg-white/10 backdrop-blur-md border border-white/20 text-white px-8 py-4 rounded-2xl font-bold hover:bg-white hover:text-navy transition-all hover:-translate-y-1 shadow-lg"
              >
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-navy/10">
                  <Linkedin className="w-5 h-5 text-white group-hover:text-navy" />
                </div>
                LinkedIn Profile
              </a>
            </div>
          </div>
        </motion.div>
      </section>

      <footer className="bg-cream py-8 border-t border-navy/10 text-center text-navy/60 text-sm">
        <p>© {new Date().getFullYear()} Antoine Millot • IA & Automation</p>
      </footer>

      {/* Floating Assistant Bubble */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col items-end gap-4 pointer-events-none">
        <AnimatePresence>
          {isAssistantOpen && (
            <motion.div 
              initial={{ opacity: 0, scale: 0.9, y: 20, transformOrigin: 'bottom right' }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.9, y: 20 }}
              className="bg-white rounded-[2.5rem] shadow-[0_20px_60px_-15px_rgba(0,0,0,0.3)] w-[90vw] max-w-[420px] overflow-hidden border border-navy/5 flex flex-col pointer-events-auto"
            >
              {/* Header Tabs */}
              <div className="bg-navy p-4 flex gap-2 shrink-0">
                <button 
                  onClick={() => setActiveTab('chat')}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'chat' ? 'bg-white text-navy shadow-lg' : 'bg-white/10 text-white hover:bg-white/20'}`}
                >
                  <Bot className="w-4 h-4" /> AI Assistant
                </button>
                <button 
                  onClick={() => setActiveTab('audit')}
                  className={`flex-1 py-2 rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-2 ${activeTab === 'audit' ? 'bg-white text-navy shadow-lg' : 'bg-white/10 text-white hover:bg-white/20'}`}
                >
                  <Wrench className="w-4 h-4" /> Audit Express
                </button>
              </div>

              {/* Content */}
              <div className="h-[450px] overflow-hidden flex flex-col bg-cream/30 border-t border-navy/10">
                {activeTab === 'chat' ? (
                  <>
                    <div ref={chatContainerRef} className="flex-1 p-5 overflow-y-auto flex flex-col gap-4">
                      <div className="flex gap-3">
                        <div className="w-8 h-8 rounded-full bg-navy text-white flex shrink-0 items-center justify-center shadow-md">
                          <Bot className="w-4 h-4" />
                        </div>
                        <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm border border-navy/5 max-w-[85%] text-sm leading-relaxed text-navy">
                          {content.contact.chat.welcome}
                        </div>
                      </div>

                      {chatMessages.map((msg, i) => (
                        <div key={i} className={`flex gap-3 ${msg.role === 'user' ? 'flex-row-reverse' : ''}`}>
                          <div className={`w-8 h-8 rounded-full flex shrink-0 items-center justify-center shadow-md ${msg.role === 'user' ? 'bg-terracotta text-white' : 'bg-navy text-white'}`}>
                            {msg.role === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
                          </div>
                          <div className={`p-3 rounded-2xl shadow-sm border border-navy/5 max-w-[85%] ${msg.role === 'user' ? 'bg-terracotta text-white rounded-tr-none' : 'bg-white text-navy rounded-tl-none'}`}>
                            <div className="text-sm leading-relaxed">
                              {msg.text}
                            </div>
                          </div>
                        </div>
                      ))}

                      {isTyping && (
                        <div className="flex gap-3">
                          <div className="w-8 h-8 rounded-full bg-navy text-white flex shrink-0 items-center justify-center shadow-md">
                            <Bot className="w-4 h-4" />
                          </div>
                          <div className="bg-white p-3 rounded-2xl rounded-tl-none shadow-sm border border-navy/5">
                            <div className="flex gap-1 items-center h-4 text-navy">
                              <motion.span animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1 }} className="w-1.5 h-1.5 bg-navy rounded-full"></motion.span>
                              <motion.span animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.2 }} className="w-1.5 h-1.5 bg-navy rounded-full"></motion.span>
                              <motion.span animate={{ scale: [1, 1.5, 1] }} transition={{ repeat: Infinity, duration: 1, delay: 0.4 }} className="w-1.5 h-1.5 bg-navy rounded-full"></motion.span>
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                    <div className="p-4 bg-white border-t border-navy/10 shrink-0">
                      <form 
                        onSubmit={(e) => {
                          e.preventDefault();
                          handleSendMessage();
                        }}
                        className="flex items-center gap-2 bg-navy/5 rounded-full p-1.5 pr-3 border border-navy/10 focus-within:border-terracotta/50 focus-within:bg-white transition-all shadow-inner"
                      >
                        <input 
                          type="text" 
                          value={userInput}
                          onChange={(e) => setUserInput(e.target.value)}
                          placeholder={content.contact.placeholder}
                          className="bg-transparent flex-1 px-3 py-1.5 outline-none text-navy placeholder:text-navy/40 text-xs"
                          disabled={isTyping}
                        />
                        <button 
                          type="submit"
                          disabled={isTyping || !userInput.trim()}
                          className="bg-navy text-white p-2 rounded-full hover:bg-terracotta transition-colors disabled:opacity-50"
                        >
                          <Send className="w-3.5 h-3.5" />
                        </button>
                      </form>
                    </div>
                  </>
                ) : (
                  <div className="p-6 overflow-y-auto flex flex-col h-full bg-navy text-white relative">
                    {auditSubmitted ? (
                      <div className="flex flex-col items-center justify-center h-full text-center">
                        <span className="text-4xl mb-4 animate-bounce">🚀</span>
                        <h3 className="text-lg font-bold mb-2">{content.audit.success}</h3>
                        <button onClick={() => setAuditSubmitted(false)} className="text-[10px] text-white/40 underline mt-4 hover:text-white">Envoyer une autre demande</button>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <div className="space-y-1.5">
                          <label className="text-[9px] uppercase tracking-widest text-white/40 font-bold">{content.audit.fieldTask}</label>
                          <textarea 
                            value={auditForm.task}
                            onChange={(e) => setAuditForm({...auditForm, task: e.target.value})}
                            placeholder={content.audit.fieldTaskPlaceholder}
                            className="w-full bg-white/5 border border-white/10 rounded-xl p-3 focus:border-terracotta transition-colors min-h-[120px] outline-none text-xs placeholder:text-white/20"
                          />
                        </div>
                        <div className="grid grid-cols-2 gap-3">
                          <div className="space-y-1.5">
                            <label className="text-[9px] uppercase tracking-widest text-white/40 font-bold">{content.audit.fieldTime}</label>
                            <input 
                              type="number"
                              value={auditForm.time}
                              onChange={(e) => setAuditForm({...auditForm, time: e.target.value})}
                              placeholder="ex: 5"
                              className="w-full bg-white/5 border border-white/10 rounded-xl p-3 focus:border-terracotta transition-colors outline-none text-xs placeholder:text-white/20"
                            />
                          </div>
                          <div className="space-y-1.5">
                            <label className="text-[9px] uppercase tracking-widest text-white/40 font-bold">{content.audit.fieldEmail}</label>
                            <input 
                              type="email"
                              value={auditForm.email}
                              onChange={(e) => setAuditForm({...auditForm, email: e.target.value})}
                              placeholder="Email"
                              className="w-full bg-white/5 border border-white/10 rounded-xl p-3 focus:border-terracotta transition-colors outline-none text-xs placeholder:text-white/20"
                            />
                          </div>
                        </div>
                        <button 
                          onClick={() => setAuditSubmitted(true)}
                          className="w-full bg-terracotta text-white py-3.5 rounded-xl font-bold text-sm hover:bg-[#C25A3D] transition-all shadow-lg active:scale-95"
                        >
                          {content.audit.cta}
                        </button>
                      </div>
                    )}
                  </div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        <motion.button 
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          onClick={() => setIsAssistantOpen(!isAssistantOpen)}
          className={`w-16 h-16 rounded-full shadow-2xl flex items-center justify-center transition-all duration-300 pointer-events-auto ${isAssistantOpen ? 'bg-white text-navy border border-navy/10' : 'bg-navy text-white hover:bg-navy/90'}`}
        >
          {isAssistantOpen ? <X className="w-8 h-8" /> : (
            <div className="relative">
              <Bot className="w-8 h-8" />
              <span className="absolute -top-1 -right-1 w-3 h-3 bg-terracotta rounded-full border-2 border-navy"></span>
            </div>
          )}
        </motion.button>
      </div>

      {/* Project Modal */}
      <AnimatePresence>
        {selectedProject && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <motion.div 
              initial={{ opacity: 0 }} 
              animate={{ opacity: 1 }} 
              exit={{ opacity: 0 }}
              onClick={() => setSelectedProject(null)}
              className="absolute inset-0 bg-navy/60 backdrop-blur-sm"
            />
            
            <motion.div 
              initial={{ opacity: 0, scale: 0.95, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 20 }}
              transition={{ type: "spring", damping: 25, stiffness: 300 }}
              className="bg-white rounded-3xl shadow-2xl w-full max-w-3xl relative z-10 overflow-hidden max-h-[90vh] overflow-y-auto"
            >
              <button 
                onClick={() => setSelectedProject(null)}
                className="absolute top-6 right-6 p-2 bg-white/50 backdrop-blur rounded-full hover:bg-black/5 transition-colors z-20"
              >
                <X className="w-5 h-5 text-navy" />
              </button>
              
              <div className={`h-48 ${selectedProject.color} p-8 flex flex-col justify-end relative overflow-hidden`}>
                <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent z-0"></div>
                <h3 className="font-serif text-4xl font-bold text-white relative z-10 mb-2">{selectedProject.title[lang]}</h3>
                <div className="inline-flex items-center gap-2 bg-white text-navy px-4 py-1.5 rounded-full text-sm font-bold w-fit shadow-lg z-10">
                  {selectedProject.resultType === 'time' && <Calendar className="w-4 h-4 text-terracotta" />}
                  {selectedProject.resultType === 'award' && <Trophy className="w-4 h-4 text-terracotta" />}
                  {selectedProject.resultType === 'metric' && <ChevronRight className="w-4 h-4 text-terracotta" />}
                  {content.projects.modal.resultLabel} : {selectedProject.result[lang]}
                </div>
              </div>
              
              <div className="p-8 md:p-10 space-y-8">
                {/* Visualizer (Looker, Video, or Image) */}
                {(selectedProject.looker || selectedProject.video || selectedProject.image) && (
                  <div className="space-y-4">
                    {/* Media Type Switcher (only if multiple) */}
                    {((selectedProject.video && selectedProject.image) || (selectedProject.looker && selectedProject.video)) && (
                      <div className="flex gap-2">
                        {selectedProject.video && (
                          <button 
                            onClick={() => setActiveMedia('video')}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${activeMedia === 'video' ? 'bg-navy text-white' : 'bg-navy/5 text-navy hover:bg-navy/10'}`}
                          >
                            {content.projects.modal.demo}
                          </button>
                        )}
                        {selectedProject.image && (
                          <button 
                            onClick={() => setActiveMedia('image')}
                            className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${activeMedia === 'image' ? 'bg-navy text-white' : 'bg-navy/5 text-navy hover:bg-navy/10'}`}
                          >
                            {content.projects.modal.arch}
                          </button>
                        )}
                      </div>
                    )}

                    <div className="w-full aspect-video bg-navy/5 rounded-2xl overflow-hidden shadow-2xl border border-navy/10 relative">
                      {activeMedia === 'looker' && selectedProject.looker && (
                        <iframe 
                          src={selectedProject.looker} 
                          className="w-full h-full border-0"
                          allowFullScreen
                          loading="lazy"
                        ></iframe>
                      )}
                      {activeMedia === 'video' && selectedProject.video && (
                        <video 
                          src={selectedProject.video} 
                          controls 
                          autoPlay 
                          loop 
                          muted 
                          className="w-full h-full object-cover"
                        />
                      )}
                      {activeMedia === 'image' && selectedProject.image && (
                        <img 
                          src={selectedProject.image} 
                          alt="Architecture" 
                          className="w-full h-full object-contain bg-white"
                        />
                      )}
                    </div>
                  </div>
                )}

                {/* No Data Explanation (if media is present but anonymized) */}
                {selectedProject.noDataExplanation && (selectedProject.video || selectedProject.image || selectedProject.looker) && (
                  <div className="bg-navy/5 border border-navy/10 p-6 rounded-2xl flex items-center gap-4">
                    <div className="w-10 h-10 rounded-full bg-navy/10 flex shrink-0 items-center justify-center text-navy/40">
                      <Bot className="w-5 h-5" />
                    </div>
                    <div>
                      <h4 className="font-bold text-navy text-sm mb-0.5">{content.projects.modal.noData}</h4>
                      <p className="text-navy/60 text-xs leading-relaxed italic">
                        {selectedProject.noDataExplanation[lang]}
                      </p>
                    </div>
                  </div>
                )}

                {/* Privacy Notice Fallback (if no media at all) */}
                {selectedProject.privacyNotice && !selectedProject.looker && !selectedProject.video && !selectedProject.image && (
                  <div className="bg-navy/5 border border-navy/10 p-8 rounded-2xl flex flex-col items-center text-center space-y-4">
                    <div className="w-16 h-16 rounded-full bg-navy/10 flex items-center justify-center text-navy/40">
                      <Bot className="w-8 h-8" />
                    </div>
                    <div className="max-w-md">
                      <h4 className="font-bold text-navy mb-2">{content.projects.modal.privacy}</h4>
                      <p className="text-navy/60 text-sm leading-relaxed">
                        {selectedProject.privacyNotice[lang]}
                      </p>
                    </div>
                  </div>
                )}

                <div className="flex flex-wrap gap-4 mb-8">
                  <div className="bg-navy/5 px-4 py-2 rounded-xl border border-navy/10">
                    <p className="text-[10px] uppercase font-bold text-navy/40 tracking-widest mb-1">{content.projects.modal.sectorLabel}</p>
                    <p className="font-bold text-navy">{selectedProject.sector[lang]}</p>
                  </div>
                </div>

                <div className="bg-terracotta/5 border border-terracotta/10 p-6 rounded-2xl">
                  <h4 className="flex items-center gap-2 font-bold text-terracotta mb-3">
                    <MessageSquare className="w-5 h-5" /> {content.projects.modal.pitch}
                  </h4>
                  <p className="text-navy text-base italic leading-relaxed">"{selectedProject.pitch[lang]}"</p>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  <div className="bg-cream/50 p-6 rounded-2xl">
                  <h4 className="flex items-center gap-2 font-bold text-navy mb-3">
                      <div className="w-2 h-2 rounded-full bg-red-400"></div> {content.projects.modal.problem}
                    </h4>
                    <p className="text-navy/70 text-sm leading-relaxed">{selectedProject.problem[lang]}</p>
                  </div>
                  
                  <div className="bg-cream/50 p-6 rounded-2xl">
                    <h4 className="flex items-center gap-2 font-bold text-navy mb-3">
                      <div className="w-2 h-2 rounded-full bg-terracotta"></div> {content.projects.modal.solution}
                    </h4>
                    <p className="text-navy/70 text-sm leading-relaxed">{selectedProject.solution[lang]}</p>
                  </div>
                </div>

                <div className="bg-navy p-6 rounded-2xl text-white">
                  <h4 className="flex items-center gap-2 font-bold mb-3 text-white">
                    <Trophy className="w-5 h-5 text-terracotta" /> {content.projects.modal.impact}
                  </h4>
                  <p className="text-white/80 text-base leading-relaxed">{selectedProject.impact[lang]}</p>
                </div>
              </div>
              
              <div className="bg-navy/5 p-6 border-t border-navy/10 flex justify-end gap-4">
                <button 
                  onClick={() => setSelectedProject(null)}
                  className="px-6 py-2.5 text-navy font-medium hover:bg-navy/10 rounded-full transition-colors"
                >
                  {content.projects.modal.close}
                </button>
                {selectedProject.link && selectedProject.link !== "#" && (
                  <a 
                    href={selectedProject.link} 
                    target="_blank" 
                    rel="noreferrer"
                    className="flex items-center gap-2 px-6 py-2.5 bg-terracotta text-white font-medium rounded-full hover:bg-[#C25A3D] transition-colors shadow-md shadow-terracotta/20"
                  >
                    <ExternalLink className="w-4 h-4" /> 
                    {selectedProject.link.includes('github.com') 
                      ? content.projects.modal.githubLink 
                      : content.projects.modal.externalLink}
                  </a>
                )}
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
