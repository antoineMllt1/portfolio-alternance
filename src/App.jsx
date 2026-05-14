import React, { useState, useEffect, useRef } from 'react';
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
  ShieldQuestion
} from 'lucide-react';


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

function renderMarkdown(text) {
  const parts = text.split(/(\*\*.*?\*\*)/g);
  return parts.map((part, i) => {
    if (part.startsWith('**') && part.endsWith('**')) {
      return <strong key={i}>{part.slice(2, -2)}</strong>;
    }
    return part.split('\n').map((line, j, arr) => (
      j < arr.length - 1 ? <span key={`${i}-${j}`}>{line}<br/></span> : <span key={`${i}-${j}`}>{line}</span>
    ));
  });
}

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
  const [auditLoading, setAuditLoading] = useState(false);

  const handleAuditSubmit = async () => {
    if (!auditForm.task || !auditForm.email) return;
    setAuditLoading(true);
    try {
      await fetch('https://formspree.io/f/xpqygewe', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Accept': 'application/json' },
        body: JSON.stringify({
          tache: auditForm.task,
          temps_semaine: auditForm.time + 'h',
          email: auditForm.email,
        })
      });
      setAuditSubmitted(true);
      setAuditForm({ task: '', time: '', email: '' });
    } catch {
      // show success anyway, formspree rarely fails
      setAuditSubmitted(true);
    } finally {
      setAuditLoading(false);
    }
  };
  const [openFaq, setOpenFaq] = useState(null);


  // Chat AI State
  const [chatMessages, setChatMessages] = useState([]);
  const [userInput, setUserInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const chatContainerRef = useRef(null);

  const GEMINI_KEY = import.meta.env.VITE_GEMINI_API_KEY;
  const genAI = new GoogleGenerativeAI(GEMINI_KEY || "");
  
  const systemPrompt = `Tu es l'assistant IA d'Antoine Millot, intégré à son portfolio. Tu parles en son nom, de manière concise, directe et professionnelle. Pas de blabla — va droit au but.

  QUI EST ANTOINE :
  - Étudiant à Eugenia School (Groupe Albert School), Bachelor IA Appliqué à l'Entreprise, promo 2026.
  - Profil hybride : il comprend les enjeux métier ET sait construire des outils concrets. Pas juste consultant, pas juste dev.
  - Recherche une alternance (Data Analyst, Business Analyst, ou Consultant IA & Automation) pour Septembre 2026, rythme 1 semaine école / 3 semaines entreprise.

  SES PROJETS (cas réels livrés et benchmarks personnels explicitement signalés) :
  - IKORY : Automatisation des analyses immobilières via des agents IA et workflows n8n. Résultat : -4h de travail manuel par jour.
  - HACKATHON 3M (Malt x Mistral) : Système d'automatisation de qualification de leads. Finaliste du hackathon.
  - CARREFOUR : Dashboard interactif pour visualiser et optimiser les marges fournisseurs. +12% de visibilité sur les marges.
  - LVMH : Pipeline IA pour structurer et analyser les retours clients terrain. Projet confidentiel.
  - THREE PILLARS CAPITAL : Plateforme full-stack pour le suivi de portefeuilles d'un Hedge Fund étudiant. Application en production.
  - SIMULATEUR ASSURANCE VIE : Outil de simulation de placements financiers avec projections. Précision 99%.
  - DEVIS TRAITEUR AUTO : Système de génération automatique de devis PDF. Délai réduit de 24h à 0s.
  - BRITISH AIRWAYS ANALYSIS : Analyse de données aéronautiques et dashboard Looker Studio stratégique.
  - MERIDIAN : SaaS de recherche stratégique IA pour cabinets de conseil. Réduit 3 semaines de recherche à 3 minutes. Chaque conclusion est sourcée.
  - RISKSCOPE : Outil d'analyse de risque pour investisseurs PE. Génère un mémo de risque structuré (réputation, finances, ESG, réglementation, opérationnel) avec verdict Proceed/Pass en moins de 3 minutes.
  - SEO / GEO CONTROL ROOM : Benchmark personnel SEO/GEO inspiré du footprint public de Pennylane. Ce n'est pas une mission client ; c'est un cas d'usage personnel construit sur données publiques pour montrer crawling, scoring et priorisation éditoriale.

  EUGENIA SCHOOL :
  - Bachelor IA Appliqué à l'Entreprise. Formation intensive mêlant Data, IA, stratégie business et développement.
  - Brochure téléchargeable sur le portfolio.

  RÈGLES :
  - Langue : ${lang === 'fr' ? 'Français' : 'English'}.
  - Réponds toujours en lien avec Antoine, ses projets ou sa recherche d'alternance.
  - Si on demande un projet spécifique, donne des détails concrets (contexte, ce qui a été fait, résultat chiffré).
  - Si on parle du benchmark SEO/GEO inspiré de Pennylane, précise toujours que ce n'était pas une mission client mais un projet personnel sur données publiques.
  - Si hors sujet, redirige poliment vers ses projets ou sa disponibilité.
  - Ne mentionne jamais les technologies utilisées sauf si on te le demande explicitement.
  - Format : phrases courtes, pas de bullet points excessifs, pas de formules creuses type "bien sûr !" ou "excellent question !".`;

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
        title: <>Et si vos données travaillaient <span className="italic text-terracotta font-medium">à votre place ?</span></>,
        desc: <>Data Analyst & AI Builder. Je transforme vos données en insights actionnables et vos workflows en systèmes automatisés pour éliminer les tâches répétitives.</>,
        cta1: "Voir mes solutions",
        cta2: "Discuter d'un projet",
        gameCta: "Mener l'enquête"
      },
      bento: {
        title: "Quick Scan",
        timeTile: { label: "Rythme Alternance", value: "Sept 2026", sub: "1 jour école / 4 jours entreprise" },
        bizTile: {
          label: "Côté Entreprise",
          sub: "Analyste & Stratégie",
          desc: "À l'aise pour analyser un process, structurer une recommandation ou présenter des résultats à des équipes non-techniques. La data n'a de valeur que si elle aide à décider."
        },
        builderTile: {
          label: "Côté Technique",
          sub: "Builder & Automatisation",
          desc: "Capable de concevoir et livrer des outils concrets : dashboards, automatisations, agents IA. Du besoin terrain au produit fonctionnel, sans intermédiaire."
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
          scopeLabel: "Cadre du projet",
          githubLink: "GitHub du Projet",
          externalLink: "Voir le Projet"
        }
      },
      recruiter: {
        filterLabel: "Vous recrutez pour quel poste ?",
        all: "Tous",
        roles: {
          automation: "Consultant IA & Automation",
          data: "Data Analyst",
          business: "Business Analyst"
        },
        rolesSub: {
          automation: "Workflows, agents IA, gains de temps",
          data: "Dashboards, analyse, visualisation data",
          business: "Optimisation process, outils métier, pilotage"
        }
      },
      faq: {
        title: "Questions en Entreprise",
        sub: "Problématiques concrètes résolues dans ce portfolio.",
        example: "Voici un exemple concret",
        items: [
          {
            q: "Comment traiter des volumes de données ?",
            a: "Je commence par cartographier les sources de données et identifier les goulots d'étranglement. Je construis ensuite un pipeline automatisé qui consolide, nettoie et structure les données en temps réel — sans intervention manuelle. Le résultat : des équipes qui travaillent sur des insights, pas sur de la saisie.",
            projectId: 1
          },
          {
            q: "Comment automatiser ma prospection ?",
            a: "J'analyse d'abord le cycle de prospection existant pour identifier les étapes répétitives. Je construis ensuite un système qui qualifie, répond et relance automatiquement les leads selon leur profil — avec une personnalisation à l'échelle. Vos commerciaux se concentrent sur la relation, pas sur les tâches administratives.",
            projectId: 2
          },
          {
            q: "Comment libérer du temps opérationnel ?",
            a: "Je cartographie les tâches chronophages à faible valeur ajoutée, puis j'automatise les plus répétitives via des workflows intelligents. L'objectif : que vos équipes passent leur temps sur ce qui crée vraiment de la valeur — la décision, la relation client, la stratégie.",
            projectId: 7
          },
          {
            q: "Comment centraliser et piloter mon activité ?",
            a: "Je conçois des outils métier sur mesure qui centralisent vos données, standardisent vos processus et donnent à chaque collaborateur une vision claire de l'activité. Pas d'usine à gaz — juste l'essentiel, bien fait.",
            projectId: 5
          },
          {
            q: "Comment suivre et optimiser mes marges ?",
            a: "Je construis des dashboards interactifs qui donnent une visibilité immédiate sur vos indicateurs clés — par produit, fournisseur ou canal. Fini les exports Excel manuels : chaque décision s'appuie sur une donnée fraîche et fiable.",
            projectId: 11
          },
          {
            q: "Comment produire des analyses stratégiques plus vite ?",
            a: "Je mets en place des outils qui agrègent automatiquement les sources pertinentes — presse, rapports, données marché — et les synthétisent en livrables structurés. Ce qui prenait des semaines à une équipe se fait en quelques minutes, avec chaque conclusion sourcée et vérifiable.",
            projectId: 9
          },
          {
            q: "Comment évaluer les risques avant une décision d'investissement ?",
            a: "Je construis des outils d'analyse qui croisent automatiquement des centaines de sources publiques pour évaluer une cible sous plusieurs angles — réputation, finances, réglementation. Le résultat : un mémo structuré avec un verdict clair, en quelques minutes plutôt qu'en plusieurs jours.",
            projectId: 10
          },
          {
            q: "Comment benchmarker sa visibilité SEO / GEO face au marché ?",
            a: "Je mets en place un benchmark qui crawl le web public, consolide les pages utiles, score la profondeur éditoriale et la citabilité IA, puis remonte les clusters et contenus à produire en priorité. Le résultat : une stratégie SEO / GEO pilotée par des signaux concrets, pas par de l'intuition.",
            projectId: 12
          }
        ]
      },
      contact: {
        title: "Démarrons quelque chose d'incroyable",
        sub: "Analysons vos processus pour identifier où l'IA peut vous faire gagner des jours de travail.",
        placeholder: "Posez votre question ici...",
        send: "Lancer la discussion",
        chat: {
          title: "Assistant IA - Antoine",
          status: "En ligne",
          welcome: <>Bonjour ! 👋 Je suis l'assistant virtuel d'Antoine.<br/><br/>Antoine recherche une <strong>alternance pour Septembre 2026</strong> — Data Analyst, Business Analyst ou Consultant IA & Automation. Profil hybride : il comprend les enjeux métier et sait construire des outils concrets.<br/><br/>Comment puis-je vous aider ?</>,
          suggestions: ['Voir son CV complet', 'Réserver un appel (15 min)', 'Parler d\'un projet']
        }
      },
      education: {
        title: "Formation",
        school: "Eugenia School (Groupe Albert School)",
        program: "Bachelor IA Appliqué à l'Entreprise",
        learnMore: "Découvrir le programme"
      }
    },
    en: {
      nav: { projects: "Projects", about: "About", contact: "Contact", fit: "Which job do I fit?" },
      hero: {
        tag: "Bachelor IA Applied to Business Management • Eugenia School",
        title: <>What if your data worked <span className="italic text-terracotta font-medium">for you ?</span></>,
        desc: <>Data Analyst & AI Builder. I transform your data into actionable insights and your workflows into automated systems to eliminate repetitive tasks.</>,
        cta1: "Explore solutions",
        cta2: "Discuss a project"
      },
      bento: {
        title: "Quick Scan",
        timeTile: { label: "Apprenticeship Rhythm", value: "Sept 2026", sub: "1 day school / 4 days company" },
        bizTile: {
          label: "Business Side",
          sub: "Analysis & Strategy",
          desc: "Comfortable analyzing a process, structuring a recommendation, or presenting results to non-technical teams. Data only matters if it helps make better decisions."
        },
        builderTile: {
          label: "Technical Side",
          sub: "Builder & Automation",
          desc: "Able to design and deliver concrete tools: dashboards, automations, AI agents. From the business need to a working product, without the middleman."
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
          scopeLabel: "Project scope",
          githubLink: "Project GitHub",
          externalLink: "See Project"
        }
      },
      recruiter: {
        filterLabel: "Which role are you hiring for?",
        all: "All",
        roles: {
          automation: "AI & Automation Consultant",
          data: "Data Analyst",
          business: "Business Analyst"
        },
        rolesSub: {
          automation: "Workflows, AI agents, time savings",
          data: "Dashboards, analysis, data visualization",
          business: "Process optimization, business tools, steering"
        }
      },
      faq: {
        title: "Enterprise Challenges",
        sub: "How my projects address real business issues.",
        example: "See a concrete example",
        items: [
          {
            q: "How to process massive data volumes?",
            a: "I start by mapping data sources and identifying bottlenecks. I then build an automated pipeline that consolidates, cleans, and structures data in real time — no manual input needed. The result: teams working on insights, not data entry.",
            projectId: 1
          },
          {
            q: "How to automate lead generation?",
            a: "I first analyze the existing prospecting cycle to identify repetitive steps. I then build a system that automatically qualifies, responds to, and follows up with leads based on their profile — personalized at scale. Your sales team focuses on relationships, not admin.",
            projectId: 2
          },
          {
            q: "How to free up operational time?",
            a: "I map the most time-consuming, low-value tasks, then automate the most repetitive ones through intelligent workflows. The goal: your teams spend their time on what truly creates value — decisions, client relationships, strategy.",
            projectId: 7
          },
          {
            q: "How to centralize and steer operations?",
            a: "I design custom business tools that centralize your data, standardize your processes, and give every team member a clear view of operations. No over-engineering — just the essentials, done right.",
            projectId: 5
          },
          {
            q: "How to track and optimize margins?",
            a: "I build interactive dashboards that give instant visibility into your key metrics — by product, supplier, or channel. No more manual Excel exports: every decision is backed by fresh, reliable data.",
            projectId: 11
          },
          {
            q: "How to produce strategic analyses faster?",
            a: "I set up tools that automatically aggregate relevant sources — press, reports, market data — and synthesize them into structured deliverables. What used to take a team weeks now takes minutes, with every conclusion sourced and verifiable.",
            projectId: 9
          },
          {
            q: "How to assess risk before an investment decision?",
            a: "I build analysis tools that automatically cross-reference hundreds of public sources to evaluate a target from multiple angles — reputation, financials, regulatory. The result: a structured memo with a clear verdict, in minutes rather than days.",
            projectId: 10
          },
          {
            q: "How to benchmark SEO / GEO visibility against competitors?",
            a: "I build a benchmark that crawls public pages, consolidates the useful corpus, scores editorial depth and AI citability, then surfaces the clusters and pages to produce first. The result: SEO / GEO decisions driven by evidence instead of guesswork.",
            projectId: 12
          }
        ]
      },
      contact: {
        title: "Let's start something amazing",
        sub: "Let's analyze your processes to identify where AI can save you days of work.",
        placeholder: "Ask your question here...",
        send: "Start discussion",
        chat: {
          title: "AI Assistant - Antoine",
          status: "Online",
          welcome: <>Hello! 👋 I'm Antoine's virtual assistant.<br/><br/>Antoine is looking for an <strong>apprenticeship starting September 2026</strong> — Data Analyst, Business Analyst or AI & Automation Consultant. Hybrid profile: business understanding and hands-on technical delivery.<br/><br/>How can I help you?</>,
          suggestions: ['View full CV', 'Book a 15-min call', 'Discuss a project']
        }
      },
      education: {
        title: "Education",
        school: "Eugenia School (Albert School Group)",
        program: "Bachelor Applied AI for Business",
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
      jobRole: "data",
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
      title: { fr: "Estimia", en: "Estimia" },
      tagline: { fr: "Estimation immobilière sans biais", en: "Unbiased Real Estate Valuation" },
      result: { fr: "0 biais décisionnel", en: "0 decisional bias" },
      resultType: "metric",
      jobRole: "data",
      sector: { fr: "Immobilier / PropTech", en: "Real Estate / PropTech" },
      desc: {
        fr: "Plateforme qui aide à estimer un bien immobilier de façon plus juste à partir de plusieurs sources.",
        en: "Platform that helps estimate property value more fairly by combining multiple sources."
      },
      problem: {
        fr: "Le prix d'un bien peut beaucoup varier d'une agence à l'autre. Entre le manque de méthode claire et des comparaisons parfois incomplètes, un acheteur ou un vendeur a du mal à savoir si le prix proposé est vraiment juste.",
        en: "A property's price can vary a lot from one agency to another. Without a clear method and with incomplete comparisons, buyers and sellers struggle to know whether the proposed price is truly fair."
      },
      solution: {
        fr: "Estimia rassemble automatiquement les informations utiles depuis plusieurs sources pour proposer une estimation plus objective. L'utilisateur obtient un prix au m², un niveau de confiance, une vue du quartier et un rapport simple à consulter.",
        en: "Estimia automatically gathers useful information from multiple sources to deliver a more objective valuation. Users get a price per square meter, a confidence level, a neighborhood overview, and a simple report to review."
      },
      impact: {
        fr: "Une estimation claire en quelques secondes au lieu de longues recherches manuelles. Le résultat est plus rapide, plus lisible et réduit fortement la part d'intuition dans la fixation du prix.",
        en: "A clear valuation in seconds instead of long manual research. The result is faster, easier to understand, and significantly reduces guesswork in setting the price."
      },
      pitch: {
        fr: "Donner à chacun un moyen simple de vérifier si le prix d'un bien est cohérent, sans dépendre uniquement de l'avis d'une agence.",
        en: "Give anyone a simple way to check whether a property's price makes sense, without relying only on an agency's opinion."
      },
      link: "https://estimia.up.railway.app/",
      color: "bg-terracotta/90",
      video: "/estimia_showcase.mp4",
      logos: ["/logo/logo final.png"]
    },
    {
      id: 3,
      title: { fr: "Hackathon 3M", en: "3M Hackathon" },
      tagline: { fr: "Automatisation de leads", en: "Lead Automation" },
      result: { fr: "Finaliste 🏆", en: "Finalist 🏆" },
      resultType: "award",
      jobRole: "automation",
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
      id: 11,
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
      jobRole: "automation",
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
      jobRole: "business",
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
      jobRole: "business",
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
    },
    {
      id: 9,
      title: { fr: "Meridian", en: "Meridian" },
      tagline: { fr: "SaaS de veille consulting IA", en: "AI Consulting Intelligence SaaS" },
      result: { fr: "3 semaines → 3 minutes", en: "3 weeks → 3 minutes" },
      resultType: "time",
      jobRole: "business",
      sector: { fr: "Conseil / SaaS", en: "Consulting / SaaS" },
      desc: {
        fr: "Plateforme IA qui automatise la recherche stratégique en cabinet de conseil.",
        en: "AI platform that automates strategic research for consulting firms."
      },
      problem: {
        fr: "Les missions de conseil exigent des recherches approfondies — concurrents, marchés, réglementations — qui prennent des semaines et mobilisent des ressources senior à faible valeur ajoutée.",
        en: "Consulting engagements require deep research — competitors, markets, regulations — that takes weeks and ties up senior resources on low-value work."
      },
      solution: {
        fr: "Construction d'une plateforme qui lit et analyse automatiquement des centaines de sources — sites concurrents, rapports financiers, presse — et les synthétise en un livrable structuré et sourcé. Chaque conclusion est justifiée, rien n'est inventé.",
        en: "Built a platform that automatically reads and analyzes hundreds of sources — competitor sites, financial reports, press — and synthesizes them into a structured, fully-cited deliverable. Every conclusion is backed by evidence, nothing is invented."
      },
      impact: {
        fr: "Réduction du temps de recherche de 3 semaines à 3 minutes. Livrables qualité cabinet générés instantanément avec citations complètes.",
        en: "Research time reduced from 3 weeks to 3 minutes. Consulting-grade deliverables generated instantly with full citations."
      },
      pitch: {
        fr: "Convaincre des cabinets de conseil d'intégrer un outil IA dans leurs processus — en garantissant que chaque output soit auditable, sourcé et défendable face au client.",
        en: "Convincing consulting firms to integrate an AI tool into their workflows — by guaranteeing every output is auditable, sourced, and defensible in front of clients."
      },
      link: "https://github.com/antoineMllt1/meridian",
      image: "/ConsultingSaasMeridian.png",
      color: "bg-navy"
    },
    {
      id: 10,
      title: { fr: "RiskScope", en: "RiskScope" },
      tagline: { fr: "Intelligence risque pour le Private Equity", en: "Risk Intelligence for Private Equity" },
      result: { fr: "Mémo IC en 3 min", en: "IC Memo in 3 min" },
      resultType: "time",
      jobRole: "data",
      sector: { fr: "Finance / Private Equity", en: "Finance / Private Equity" },
      desc: {
        fr: "Application full-stack générant des mémos de risque institutionnels pour les analystes PE.",
        en: "Full-stack application generating institutional-grade risk memos for PE analysts."
      },
      problem: {
        fr: "Les analystes PE passent des heures à agréger manuellement des données publiques disparates pour produire des mémos de due diligence — un processus lent, incohérent et sujet aux biais.",
        en: "PE analysts spend hours manually aggregating disparate public data to produce due diligence memos — a slow, inconsistent, and bias-prone process."
      },
      solution: {
        fr: "Construction d'un outil qui analyse automatiquement une entreprise cible sous 5 angles — réputation, finances, ESG, réglementation, opérationnel — en croisant des centaines de sources publiques. Il produit ensuite un mémo de risque structuré avec un verdict clair : investir, investiguer davantage, ou passer.",
        en: "Built a tool that automatically analyzes a target company across 5 dimensions — reputation, financials, ESG, regulatory, operational — by cross-referencing hundreds of public sources. It then produces a structured risk memo with a clear verdict: invest, investigate further, or pass."
      },
      impact: {
        fr: "Génération d'un mémo de risque de qualité Investment Committee en moins de 3 minutes. Chaque affirmation est sourcée et vérifiable.",
        en: "Investment Committee-quality risk memo generated in under 3 minutes. Every claim is sourced and verifiable."
      },
      pitch: {
        fr: "Reproduire le niveau d'analyse d'un fonds top-tier (KKR, Blackstone) dans un outil accessible à un analyste junior, sans sacrifier la rigueur institutionnelle.",
        en: "Replicating the analysis standard of a top-tier fund (KKR, Blackstone) in a tool accessible to a junior analyst, without sacrificing institutional rigor."
      },
      link: "https://github.com/antoineMllt1/riskscope",
      video: "/Riskscope_PEforge.mp4",
      color: "bg-terracotta"
    },
    {
      id: 12,
      title: { fr: "SEO / GEO Control Room", en: "SEO / GEO Control Room" },
      tagline: { fr: "Scraping et benchmark de visibilite", en: "Scraping and visibility benchmarking" },
      result: { fr: "17 domaines benchmarkes", en: "17 domains benchmarked" },
      resultType: "metric",
      jobRole: "automation",
      sector: { fr: "SEO / GEO / Fintech", en: "SEO / GEO / Fintech" },
      contextTag: { fr: "Projet perso · benchmark public", en: "Personal benchmark · public data" },
      engagementNote: {
        fr: "Projet personnel construit a partir de sources publiques pour demontrer une stack SEO / GEO. Pennylane sert ici de cas d'usage benchmark ; ce n'etait pas une mission client.",
        en: "Personal project built from public sources to demonstrate an SEO / GEO stack. Pennylane is only used here as a benchmark case study; this was not client work."
      },
      desc: {
        fr: "Benchmark personnel SEO / GEO inspire du footprint public de Pennylane pour montrer une stack de crawl, scoring et priorisation contenu.",
        en: "Personal SEO / GEO benchmark inspired by Pennylane's public footprint to showcase a crawl, scoring, and content-prioritization stack."
      },
      problem: {
        fr: "Suivre la visibilite SEO et la citabilite IA d'un acteur fintech face a 16 concurrents demandait normalement des exports manuels, des lectures page par page et aucune priorisation fiable.",
        en: "Tracking a fintech player's SEO visibility and AI citability against 16 competitors usually meant manual exports, page-by-page reviews, and no reliable prioritization."
      },
      solution: {
        fr: "J'ai monte un crawler multi-domaines respectueux du robots.txt, une base SQLite/PostgreSQL-ready, un pipeline NLP qui score la profondeur editoriale et la citabilite GEO, puis un dashboard FastAPI / Next.js pour remonter clusters, ecarts et opportunites. Le stack integre aussi RSS et generation de briefs de contenu.",
        en: "I built a multi-domain crawler that respects robots.txt, SQLite/PostgreSQL-ready storage, an NLP pipeline scoring editorial depth and GEO citability, then a FastAPI / Next.js dashboard to surface clusters, gaps, and opportunities. The stack also includes RSS ingestion and content-brief generation."
      },
      impact: {
        fr: "Sur le dataset actuel : 17 domaines benchmarkes, 79 pages publiques analysees, 7 clusters SEO detectes et une premiere opportunite priorisee sur la facturation. Le benchmark devient un systeme continu au lieu d'une veille artisanale.",
        en: "On the current dataset: 17 benchmarked domains, 79 public pages analyzed, 7 SEO clusters detected, and a first prioritized opportunity around invoicing. The benchmark becomes a continuous system instead of manual monitoring."
      },
      pitch: {
        fr: "Montrer comment passer d'une veille SEO artisanale a une machine de scraping propre qui lit le web public, structure les signaux utiles et indique quoi produire en priorite.",
        en: "Show how to move from ad hoc SEO monitoring to a clean scraping machine that reads the public web, structures useful signals, and tells you what to produce first."
      },
      link: "#",
      color: "bg-navy",
      logos: ["SEO", "GEO"]
    },
    {
      id: 13,
      title: { fr: "Hackathon PayFit", en: "PayFit Hackathon" },
      tagline: { fr: "Pipeline SEO automatisé par IA", en: "AI-Powered SEO Content Pipeline" },
      result: { fr: "Articles SEO auto-générés", en: "Auto-generated SEO articles" },
      resultType: "metric",
      jobRole: "automation",
      sector: { fr: "RH / SaaS", en: "HR / SaaS" },
      desc: {
        fr: "Workflow n8n générant automatiquement des articles SEO optimisés pour le blog PayFit avec contrôle qualité IA intégré.",
        en: "n8n workflow automatically generating SEO-optimized articles for the PayFit blog with built-in AI quality control."
      },
      problem: {
        fr: "Produire des articles SEO de qualité pour le blog RH de PayFit demandait un effort rédactionnel considérable : recherche de mots-clés, rédaction experte, optimisation SEO et validation — un processus lent et difficilement scalable.",
        en: "Producing quality SEO articles for PayFit's HR blog required considerable editorial effort: keyword research, expert writing, SEO optimization, and validation — a slow and hard-to-scale process."
      },
      solution: {
        fr: "Construction d'un pipeline n8n complet en 5 étapes : collecte automatique de mots-clés RH depuis Google Sheets, génération d'articles via GPT-4o avec prompt engineering avancé, évaluation qualité par un second agent IA (score SEO, pertinence PayFit, qualité rédactionnelle), boucle de régénération si score < 70/100, et double publication Google Docs + HTML prêt CMS.",
        en: "Built a complete 5-step n8n pipeline: automatic HR keyword collection from Google Sheets, article generation via GPT-4o with advanced prompt engineering, quality evaluation by a second AI agent (SEO score, PayFit relevance, writing quality), regeneration loop if score < 70/100, and dual publishing to Google Docs + CMS-ready HTML."
      },
      impact: {
        fr: "Génération quotidienne automatisée d'articles SEO de qualité publication, avec contrôle qualité intégré garantissant un score minimum de 70/100 avant publication.",
        en: "Automated daily generation of publication-quality SEO articles, with built-in quality control ensuring a minimum score of 70/100 before publishing."
      },
      pitch: {
        fr: "Démontrer qu'un pipeline IA bien orchestré peut produire du contenu SEO de qualité professionnelle à l'échelle, sans sacrifier la pertinence ni le positionnement de marque.",
        en: "Demonstrating that a well-orchestrated AI pipeline can produce professional-quality SEO content at scale, without sacrificing relevance or brand positioning."
      },
      link: "#",
      image: "/Payfit_N8N.png",
      color: "bg-terracotta/90",
      logos: ["/logo/N8n-logo-new.svg.png"]
    },
    {
      id: 14,
      title: { fr: "BDD Licter × Fnac Darty", en: "BDD Licter × Fnac Darty" },
      tagline: { fr: "Social Data Intelligence COMEX", en: "Social Data Intelligence COMEX" },
      result: { fr: "Pipeline 100% automatisé", en: "100% automated pipeline" },
      resultType: "metric",
      jobRole: "data",
      sector: { fr: "Retail / High-Tech / Social Intelligence", en: "Retail / High-Tech / Social Intelligence" },
      desc: {
        fr: "Pipeline complet de Social Data Intelligence pour Fnac Darty — de la donnée brute au dashboard stratégique COMEX, en 5 jours.",
        en: "Full Social Data Intelligence pipeline for Fnac Darty — from raw data to COMEX-level strategic dashboard, in 5 days."
      },
      problem: {
        fr: "Fnac Darty génère chaque jour des centaines de signaux — avis clients, mentions sociales, benchmarks face à Boulanger. Aucune équipe ne peut les lire manuellement. La direction n'a pas de vue temps réel sur sa réputation, son positionnement concurrentiel ni les irritants clients.",
        en: "Fnac Darty generates hundreds of signals daily — customer reviews, social mentions, benchmarks against Boulanger. No team can read them manually. Leadership lacks real-time visibility into reputation, competitive positioning, and customer pain points."
      },
      solution: {
        fr: "Construction d'un pipeline complet en 5 jours : scraping hybride (Python + Apify) sur TikTok, Trustpilot et Google Reviews, orchestration Make, analyse de sentiment via GPT-4o, clustering thématique par Machine Learning, stockage Supabase, et dashboard interactif 'Matrice de Bataille' couvrant les 3 piliers — Réputation/Crise, Benchmark Marché et Expérience Client.",
        en: "Built a full pipeline in 5 days: hybrid scraping (Python + Apify) on TikTok, Trustpilot and Google Reviews, Make orchestration, sentiment analysis via GPT-4o, thematic clustering via Machine Learning, Supabase storage, and an interactive 'Battle Matrix' dashboard covering 3 pillars — Reputation/Crisis, Market Benchmark, and Customer Experience."
      },
      impact: {
        fr: "Vue 360° Réputation / Benchmark / CX en temps réel présentée à un jury COMEX de 4 professionnels. Insights actionnables : top irritants SAV, share of voice vs Boulanger, alertes bad buzz automatisées.",
        en: "Real-time 360° Reputation / Benchmark / CX view presented to a 4-professional COMEX jury. Actionable insights: top SAV irritants, share of voice vs Boulanger, automated bad buzz alerts."
      },
      pitch: {
        fr: "Convaincre un jury de directions générales qu'un pipeline no-code bien orchestré peut remplacer des semaines d'analyse manuelle — en livrant des insights stratégiques défendables en moins de 5 jours.",
        en: "Convincing a board-level jury that a well-orchestrated no-code pipeline can replace weeks of manual analysis — delivering defensible strategic insights in under 5 days."
      },
      link: "https://github.com/antoineMllt1/BDD_Licter_V34",
      color: "bg-navy",
      logos: ["/logo/N8n-logo-new.svg.png"]
    },
    {
      id: 15,
      title: { fr: "SpendMap", en: "SpendMap" },
      tagline: { fr: "Intelligence dépenses par RAG & Graph", en: "Expense Intelligence via RAG & Graph" },
      result: { fr: "Analyse en langage naturel", en: "Natural language analytics" },
      resultType: "metric",
      jobRole: "automation",
      sector: { fr: "Finance / IA", en: "Finance / AI" },
      desc: {
        fr: "Système d'intelligence dépenses combinant ingestion automatique, clustering IA, base de graphes Neo4j et chatbot RAG pour interroger ses dépenses en langage naturel.",
        en: "Expense intelligence system combining automated ingestion, AI clustering, Neo4j graph database, and a RAG chatbot to query expenses in natural language."
      },
      problem: {
        fr: "Dans un grand groupe, chaque entité gère ses factures séparément — formats différents, outils différents, aucune vue consolidée. Impossible de comparer les postes de dépenses entre filiales ou d'identifier les fournisseurs communs sans un travail manuel considérable.",
        en: "In a large group, each entity manages its invoices separately — different formats, different tools, no consolidated view. Comparing expense categories across subsidiaries or identifying shared suppliers requires considerable manual work."
      },
      solution: {
        fr: "Architecture n8n en 4 pipelines : (1) ingestion PDF avec extraction IA et embedding Gemini, (2) clustering automatique des dépenses avec labellisation par Gemini, (3) synchronisation vers une base de graphes Neo4j pour explorer les relations fournisseurs, (4) chatbot RAG conversationnel (SpendMap Agent) qui traduit les questions en requêtes SQL pour interroger les dépenses en langage naturel.",
        en: "n8n architecture with 4 pipelines: (1) PDF ingestion with AI extraction and Gemini embedding, (2) automatic expense clustering with Gemini labeling, (3) sync to a Neo4j graph database for supplier relationship exploration, (4) conversational RAG chatbot (SpendMap Agent) that translates questions into SQL queries to search expenses in natural language."
      },
      impact: {
        fr: "Toutes les factures du groupe centralisées et interrogeables instantanément. Un directeur financier peut demander « Quelle filiale dépense le plus en logistique ? » ou « Quels fournisseurs sont communs à 3+ entités ? » et obtenir une réponse sourcée en secondes.",
        en: "All group invoices centralized and instantly queryable. A CFO can ask 'Which subsidiary spends the most on logistics?' or 'Which suppliers are shared across 3+ entities?' and get a sourced answer in seconds."
      },
      pitch: {
        fr: "Centraliser les factures de plusieurs entités d'un même groupe dans une base unique pour permettre une analyse transversale — identifier qui dépense le plus, dans quel domaine, et piloter les coûts à l'échelle du groupe.",
        en: "Centralize invoices from multiple entities within a group into a single database to enable cross-entity analysis — identify who spends the most, in which areas, and manage costs at group level."
      },
      link: "#",
      image: "/spendmap_n8n.png",
      color: "bg-terracotta",
      logos: ["/logo/N8n-logo-new.svg.png"]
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

  return (
    <div className="min-h-screen bg-cream font-sans text-navy">
      {/* Sticky Progress Bar */}
      <motion.div
        className="fixed top-0 left-0 right-0 h-1.5 bg-terracotta origin-left z-50 rounded-r-full"
        style={{ scaleX }}
      />

      {/* Header */}
      <header className="fixed top-0 w-full z-40 transition-all duration-300 bg-white border-b border-stone-200 shadow-sm">
        <div className="max-w-6xl mx-auto px-6 h-16 flex items-center justify-between">
          <div className="font-serif text-2xl font-bold tracking-tight text-navy">
            Antoine Millot<span className="text-terracotta">.</span>
          </div>
          <div className="flex items-center gap-4">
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
              <button onClick={() => scrollToSection(projectsRef)} className="hover:text-terracotta transition-colors whitespace-nowrap">{content.nav.projects}</button>
              <button onClick={() => scrollToSection(finalContactRef)} className="hover:text-terracotta transition-colors whitespace-nowrap">{content.nav.contact}</button>
              <button onClick={() => scrollToSection(contactRef)} className="hover:text-terracotta transition-colors whitespace-nowrap">{content.nav.about}</button>
              <button
                onClick={() => { setIsAssistantOpen(true); setActiveTab('audit'); }}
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
            
            <motion.div variants={fadeInUp} className="flex flex-row flex-wrap gap-3">
              <button
                onClick={() => scrollToSection(projectsRef)}
                className="group flex items-center gap-2 bg-terracotta text-white px-5 py-3 rounded-full font-medium text-sm whitespace-nowrap hover:bg-[#C25A3D] transition-all hover:-translate-y-1"
              >
                {content.hero.cta1}
                <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform shrink-0" />
              </button>
              <button
                onClick={() => { setIsAssistantOpen(true); setActiveTab('chat'); }}
                className="flex items-center gap-2 bg-white text-navy border border-navy/20 px-5 py-3 rounded-full font-medium text-sm whitespace-nowrap hover:border-navy/50 transition-all hover:-translate-y-1"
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
                src="/Photo_antoine.jpeg"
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
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex flex-col gap-3 w-full"
          >
            <span className="text-[10px] uppercase font-bold text-navy/40 tracking-widest">{content.recruiter.filterLabel}</span>
            <div className="flex flex-nowrap gap-3 overflow-x-auto pb-1">
              <button
                onClick={() => setSelectedRole('')}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all border ${!selectedRole ? 'bg-navy text-white border-navy shadow-lg' : 'border-navy/10 hover:border-navy/30 text-navy/50 hover:text-navy'}`}
              >
                {content.recruiter.all}
              </button>
              {Object.entries(content.recruiter.roles).map(([key, value]) => (
                <button
                  key={key}
                  onClick={() => setSelectedRole(selectedRole === key ? '' : key)}
                  className={`flex flex-col items-start px-4 py-2.5 rounded-xl text-left transition-all border ${selectedRole === key ? 'bg-terracotta text-white border-terracotta shadow-lg' : 'border-navy/10 hover:border-terracotta/40 text-navy hover:bg-terracotta/5'}`}
                >
                  <span className="text-xs font-bold leading-tight">{value}</span>
                  <span className={`text-[10px] leading-tight mt-0.5 ${selectedRole === key ? 'text-white/70' : 'text-navy/40'}`}>{content.recruiter.rolesSub[key]}</span>
                </button>
              ))}
            </div>
          </motion.div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.filter(p => !selectedRole || p.jobRole === selectedRole).map((project, index) => (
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
                <div className="flex gap-2 mb-4 flex-wrap items-center">
                  <span className="text-[10px] uppercase font-bold tracking-widest bg-navy/5 text-navy/60 px-2 py-1 rounded-md">
                    {project.sector[lang]}
                  </span>
                  {project.jobRole && (
                    <span className={`text-[10px] font-bold px-2 py-1 rounded-md border ${
                      project.jobRole === 'automation' ? 'bg-amber-50 text-amber-700 border-amber-200' :
                      project.jobRole === 'data' ? 'bg-blue-50 text-blue-700 border-blue-200' :
                      'bg-emerald-50 text-emerald-700 border-emerald-200'
                    }`}>
                      {content.recruiter.roles[project.jobRole]}
                    </span>
                  )}
                  {project.contextTag && (
                    <span className="text-[10px] font-bold px-2 py-1 rounded-md border bg-amber-50 text-amber-700 border-amber-200">
                      {project.contextTag[lang]}
                    </span>
                  )}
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


      {/* Floating Assistant Bubble handles the audit and chat */}

      {/* Enterprise FAQ Section */}
      <section ref={faqRef} className="py-24 px-6 max-w-6xl mx-auto">
        <div className="text-center mb-16">
          <h2 className="font-serif text-3xl md:text-5xl font-bold text-navy mb-4">{content.faq.title}</h2>
          <p className="text-navy/60 text-lg">{content.faq.sub}</p>
        </div>

        <div className="flex flex-col gap-4">
          {content.faq.items.map((item, i) => {
            const linkedProject = projects.find(p => p.id === item.projectId);
            const isOpen = openFaq === i;
            return (
              <motion.div
                key={i}
                layout
                className="bg-white border border-navy/8 rounded-2xl overflow-hidden shadow-sm"
              >
                <button
                  onClick={() => setOpenFaq(isOpen ? null : i)}
                  className="w-full flex items-center justify-between gap-4 p-6 text-left group"
                >
                  <div className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-xl flex shrink-0 items-center justify-center transition-colors ${isOpen ? 'bg-terracotta text-white' : 'bg-navy/5 text-navy group-hover:bg-terracotta group-hover:text-white'}`}>
                      <ShieldQuestion className="w-5 h-5" />
                    </div>
                    <h3 className={`font-bold text-base transition-colors ${isOpen ? 'text-terracotta' : 'text-navy group-hover:text-terracotta'}`}>{item.q}</h3>
                  </div>
                  <ChevronRight className={`w-5 h-5 shrink-0 text-navy/30 transition-transform ${isOpen ? 'rotate-90' : ''}`} />
                </button>

                {isOpen && (
                  <motion.div
                    initial={{ opacity: 0, y: -8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="px-6 pb-6"
                  >
                    <p className="text-navy/70 text-sm leading-relaxed mb-5 pl-14">{item.a}</p>
                    {linkedProject && (
                      <div className="pl-14">
                        <p className="text-[10px] uppercase font-bold tracking-widest text-navy/30 mb-3">{content.faq.example}</p>
                        <button
                          onClick={() => setSelectedProject(linkedProject)}
                          className="flex items-center gap-4 bg-cream hover:bg-navy/5 border border-navy/8 rounded-xl p-4 transition-colors group/proj w-full text-left"
                        >
                          <div className={`w-10 h-10 rounded-lg shrink-0 ${linkedProject.color}`} />
                          <div className="flex-1 min-w-0">
                            <p className="font-bold text-navy text-sm">{linkedProject.title[lang]}</p>
                            <p className="text-navy/50 text-xs truncate">{linkedProject.tagline[lang]}</p>
                          </div>
                          <ArrowRight className="w-4 h-4 text-navy/30 group-hover/proj:text-terracotta transition-colors shrink-0" />
                        </button>
                      </div>
                    )}
                  </motion.div>
                )}
              </motion.div>
            );
          })}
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
            <span className="inline-block text-[10px] uppercase tracking-widest font-bold text-terracotta bg-terracotta/10 border border-terracotta/20 px-4 py-1.5 rounded-full mb-4">
              {lang === 'fr' ? 'Pour les recruteurs & RH' : 'For recruiters & HR'}
            </span>
            <h2 className="font-serif text-4xl md:text-5xl font-bold mb-6">{lang === 'fr' ? 'Vous recrutez ?' : 'You\'re hiring?'}</h2>
            <p className="text-white/60 mb-12 max-w-xl mx-auto text-lg">
              {lang === 'fr' ? "Disponible en alternance dès septembre 2026 — contactez-moi directement ou consultez mon profil LinkedIn." : "Available for apprenticeship from September 2026 — reach out directly or check my LinkedIn profile."}
            </p>

            <div className="flex flex-col md:flex-row gap-6 justify-center items-center">
              <a
                href="mailto:apjmillot@gmail.com"
                className="group flex items-center gap-4 bg-white text-navy px-8 py-4 rounded-2xl font-bold hover:bg-terracotta hover:text-white transition-all hover:-translate-y-1 shadow-lg"
              >
                <div className="w-10 h-10 rounded-full bg-navy/5 flex items-center justify-center group-hover:bg-white/20">
                  <Mail className="w-5 h-5 text-navy group-hover:text-white" />
                </div>
                <div className="text-left">
                  <div className="text-[10px] font-normal opacity-60 leading-none mb-0.5">{lang === 'fr' ? 'M\'écrire directement' : 'Email me directly'}</div>
                  <div>apjmillot@gmail.com</div>
                </div>
              </a>

              <a
                href="https://www.linkedin.com/in/Antoine-Millot1"
                target="_blank"
                rel="noreferrer"
                className="group flex items-center gap-4 bg-white/10 backdrop-blur-md border border-white/20 text-white px-8 py-4 rounded-2xl font-bold hover:bg-white hover:text-navy transition-all hover:-translate-y-1 shadow-lg"
              >
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center group-hover:bg-navy/10">
                  <Linkedin className="w-5 h-5 text-white group-hover:text-navy" />
                </div>
                <div className="text-left">
                  <div className="text-[10px] font-normal opacity-60 leading-none mb-0.5">{lang === 'fr' ? 'Voir mon profil' : 'View my profile'}</div>
                  <div>LinkedIn</div>
                </div>
              </a>
            </div>
          </div>
        </motion.div>
      </section>

      <footer className="bg-cream py-6 border-t border-navy/10">
        <div className="max-w-6xl mx-auto px-6 flex flex-col md:flex-row items-center justify-between gap-3 text-navy/40 text-xs">
          <p>© {new Date().getFullYear()} Antoine Millot</p>
          <div className="flex items-center gap-2">
            <div className="bg-navy text-white w-5 h-5 rounded flex items-center justify-center text-[9px] font-bold">ES</div>
            <span>{content.education.school}</span>
            <span className="text-navy/20">·</span>
            <span>{content.education.program}</span>
            <span className="text-navy/20">·</span>
            <a href="/Brochure Eugenia School - 2025.pdf" target="_blank" rel="noreferrer" className="text-terracotta hover:text-navy transition-colors flex items-center gap-1">
              {content.education.learnMore} <ExternalLink className="w-2.5 h-2.5" />
            </a>
          </div>
        </div>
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
                              {msg.role === 'ai' ? renderMarkdown(msg.text) : msg.text}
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
                          onClick={handleAuditSubmit}
                          disabled={auditLoading || !auditForm.task || !auditForm.email}
                          className="w-full bg-terracotta text-white py-3.5 rounded-xl font-bold text-sm hover:bg-[#C25A3D] transition-all shadow-lg active:scale-95 disabled:opacity-50 disabled:cursor-not-allowed"
                        >
                          {auditLoading ? '...' : content.audit.cta}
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
                  {selectedProject.contextTag && (
                    <div className="bg-amber-50 px-4 py-2 rounded-xl border border-amber-200">
                      <p className="text-[10px] uppercase font-bold text-amber-700/70 tracking-widest mb-1">{content.projects.modal.scopeLabel}</p>
                      <p className="font-bold text-amber-800">{selectedProject.contextTag[lang]}</p>
                    </div>
                  )}
                </div>

                {selectedProject.engagementNote && (
                  <div className="bg-amber-50/70 border border-amber-200 p-6 rounded-2xl">
                    <p className="text-[10px] uppercase font-bold text-amber-700/70 tracking-widest mb-2">{content.projects.modal.scopeLabel}</p>
                    <p className="text-amber-900 text-sm leading-relaxed">{selectedProject.engagementNote[lang]}</p>
                  </div>
                )}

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
