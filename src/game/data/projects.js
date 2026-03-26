export const projects = [
  {
    id: 1,
    caseNumber: "001",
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
    video: "/Estimia_ikory.mp4",
    image: "/n8n_ikory.png",
    logos: ["/logo/ikory%20logo.png", "/logo/N8n-logo-new.svg.png"]
  },
  {
    id: 2,
    caseNumber: "002",
    title: { fr: "Estimia", en: "Estimia" },
    tagline: { fr: "Estimation immobilière sans biais", en: "Unbiased Real Estate Valuation" },
    result: { fr: "0 biais décisionnel", en: "0 decisional bias" },
    resultType: "metric",
    jobRole: "data",
    sector: { fr: "Immobilier / PropTech", en: "Real Estate / PropTech" },
    desc: {
      fr: "Plateforme full-stack éliminant les biais des agences via un algorithme de valorisation propriétaire et du scraping multi-sources.",
      en: "Full-stack platform eliminating agency bias via a proprietary valuation algorithm and multi-source scraping."
    },
    problem: {
      fr: "Les agences immobilières estiment les biens avec des biais décisionnels : intérêt personnel, absence de méthode rigoureuse, données comparables insuffisantes. L'acheteur ou le vendeur n'a aucun moyen objectif de valider le prix proposé.",
      en: "Real estate agencies value properties with decisional bias: self-interest, no rigorous methodology, insufficient comparable data. Buyers and sellers have no objective way to validate a proposed price."
    },
    solution: {
      fr: "Outil de scraping multi-sources (DVF gouvernemental + SeLoger via Puppeteer headless contournant le bot-shield DataDome) couplé à un algorithme statistique pondéré calculant un prix/m² avec score de confiance (1-5 étoiles). Analyse de quartier (transport, sécurité, écoles), carte interactive Leaflet et export PDF.",
      en: "Multi-source scraping tool (government DVF + SeLoger via headless Puppeteer bypassing DataDome bot-shield) paired with a weighted statistical algorithm computing a price/m² with confidence score (1-5 stars). Neighborhood analysis (transport, safety, schools), interactive Leaflet map, and PDF export."
    },
    impact: {
      fr: "Valorisation objective en quelques secondes contre plusieurs jours pour un expert. Application déployée en production sur Railway. Réduction radicale du biais humain dans l'estimation immobilière.",
      en: "Objective valuation in seconds vs. days for a human expert. App deployed to production on Railway. Radical reduction of human bias in property pricing."
    },
    pitch: {
      fr: "Remplacer l'intuition d'une agence par un modèle mathématique robuste, tout en rendant l'outil accessible à n'importe quel particulier non-expert.",
      en: "Replacing agency gut-feeling with a robust mathematical model, while keeping the tool accessible to any non-expert individual."
    },
    link: "https://bozoimo-production.up.railway.app/",
    logos: ["/logo/logo final.png"]
  },
  {
    id: 3,
    caseNumber: "003",
    title: { fr: "Hackathon 3M", en: "3M Hackathon" },
    tagline: { fr: "Automatisation de leads", en: "Lead Automation" },
    result: { fr: "Finaliste \u{1F3C6}", en: "Finalist \u{1F3C6}" },
    resultType: "award",
    jobRole: "automation",
    sector: { fr: "Marketing Digital", en: "Digital Marketing" },
    desc: {
      fr: "Création d'un système d'automatisation de leads pour Malt via Mistral AI.",
      en: "Designed a lead automation system for Malt using Mistral AI."
    },
    problem: {
      fr: "La qualification et l'engagement des leads sur la plateforme Malt prenaient trop de temps et manquaient de personnalisation à l'échelle.",
      en: "Qualifying and engaging leads on the Malt platform was time-consuming and lacked scaleable personalization."
    },
    solution: {
      fr: "Développement d'un agent conversationnel et d'un pipeline d'automatisation via Make.com intégrant le LLM français Mistral AI pour répondre et qualifier automatiquement de nouveaux leads.",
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
    logos: ["/logo/malt_logo_3M2.png", "/logo/Mistral-AI-Logo3M3.jpg", "/logo/Make-com-Logo_3M1.jpg"]
  },
  {
    id: 4,
    caseNumber: "004",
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
      fr: "Création d'un Dashboard Looker interactif consolidant les données complexes pour offrir une vue macro et micro de la rentabilité fournisseur.",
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
    logos: ["/logo/carrefour_logo.gif"]
  },
  {
    id: 5,
    caseNumber: "005",
    title: { fr: "Dashboard LVMH", en: "LVMH Dashboard" },
    tagline: { fr: "Intelligence client via IA", en: "AI Client Intelligence" },
    result: { fr: "Confidentiel \u{1F512}", en: "Confidential \u{1F512}" },
    resultType: "metric",
    jobRole: "automation",
    sector: { fr: "Luxe", en: "Luxury" },
    desc: {
      fr: "Système d'intelligence assisté par IA pour la structuration de données de vente.",
      en: "AI-assisted intelligence system for sales data structuring."
    },
    problem: {
      fr: "Nécessité de transformer des insights clients informels en données exploitables pour la stratégie de marque.",
      en: "Need to transform informal client insights into actionable data for brand strategy."
    },
    solution: {
      fr: "Pipeline d'IA propriétaire traitant les retours terrain pour extraire des tendances de consommation.",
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
    logos: ["/logo/lvmh_logo.png"]
  },
  {
    id: 6,
    caseNumber: "006",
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
      fr: "Conception complète d'un dashboard Next.js avec Supabase et Row Level Security (RLS) pour isoler strictement les portefeuilles des analystes.",
      en: "Complete design of a Next.js dashboard with Supabase and Row Level Security (RLS) to strictly isolate analyst portfolios."
    },
    impact: {
      fr: "Lancement d'une plateforme robuste (production-grade) centralisant le suivi et offrant une UI d'analyse avec Recharts.",
      en: "Launched a robust (production-grade) platform centralizing tracking and offering an analytics UI with Recharts."
    },
    pitch: {
      fr: "Développer une interface intuitive pour rendre accessible le suivi de KPIs financiers complexes.",
      en: "Developing an intuitive interface to make tracking complex financial KPIs accessible."
    },
    link: "https://github.com/antoineMllt1/ant-s-hedgefund",
    video: "/simu_hedgefund.mp4"
  },
  {
    id: 7,
    caseNumber: "007",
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
      fr: "La complexité des produits d'assurance vie rend la projection de gains future illisibles pour les clients non-experts.",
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
    video: "/simu-assurancevie.mp4"
  },
  {
    id: 8,
    caseNumber: "008",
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
      fr: "Interface intuitive de sélection d'options générant instantanément un PDF de devis précis basé sur la logique métier.",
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
    video: "/simulateur_devis_traiteur.mp4"
  },
  {
    id: 9,
    caseNumber: "009",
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
      fr: "Modélisation de données complexe et création d'un dashboard interactif Looker Studio pour visualiser les KPIs critiques.",
      en: "Complex data modeling and creation of an interactive Looker Studio dashboard to visualize critical KPIs."
    },
    impact: {
      fr: "Démonstration d'une maîtrise complète de la chaîne de valeur de la donnée : de l'extraction à la visualisation stratégique.",
      en: "Demonstrated complete mastery of the data value chain: from extraction to strategic visualization."
    },
    pitch: {
      fr: "Transformer une masse de données brutes en un audit stratégique clair orienté vers l'aide à la décision.",
      en: "Transforming a mass of raw data into a clear strategic audit oriented towards decision support."
    },
    link: "#",
    looker: "https://lookerstudio.google.com/embed/reporting/7ea719f7-6de6-4841-94b1-0cb21f03153a/page/dI8bE",
    logos: ["/logo/british_airways_logo.svg"]
  },
  {
    id: 10,
    caseNumber: "010",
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
    image: "/ConsultingSaasMeridian.png"
  },
  {
    id: 11,
    caseNumber: "011",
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
    video: "/Riskscope_PEforge.mp4"
  }
];
