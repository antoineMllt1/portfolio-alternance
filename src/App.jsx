import React, { useState, useEffect } from 'react';
import { motion, useScroll, useSpring, AnimatePresence } from 'framer-motion';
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
  Linkedin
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

export default function App() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 100,
    damping: 30,
    restDelta: 0.001
  });

  const [selectedProject, setSelectedProject] = useState(null);

  // Projects data
  const projects = [
    {
      id: 1,
      title: "Optimisation IKORY",
      tagline: "Workflows IA pour l'immobilier",
      result: "-4h de travail/jour",
      resultType: "time",
      desc: "Analyse immobilière automatisée de plusieurs heures à moins de 5 minutes.",
      problem: "Les analystes passaient des heures à traiter manuellement des données pour plus de 150 biens immobiliers, créant un goulot d'étranglement majeur.",
      solution: "Mise en place de workflows complexes via n8n et Make.com, couplés à des agents IA capables d'analyser et synthétiser les données de 150+ biens en parallèle.",
      impact: "Réduction du temps d'analyse de plusieurs heures à moins de 5 minutes. Gain de productivité massif et élimination des erreurs humaines.",
      link: "#",
      color: "bg-navy"
    },
    {
      id: 2,
      title: "Hackathon 3M",
      tagline: "Automatisation de leads",
      result: "Finaliste 🏆",
      resultType: "award",
      desc: "Création d'un système d'automatisation de leads pour Malt via Mistral AI.",
      problem: "La qualification et l'engagement des leads sur la plateforme Malt prenaient trop de temps et manquaient de personnalisation à l'échelle.",
      solution: "Développement d'un agent conversationnel et d'un pipeline d'automatisation intégrant le LLM français Mistral AI pour répondre et qualifier automatiquement de nouveaux leads.",
      impact: "Sélectionné comme Finaliste du Hackathon. Conversion et réactivité des réponses améliorées drastiquement.",
      link: "#",
      color: "bg-terracotta/90"
    },
    {
      id: 3,
      title: "Dashboard Carrefour",
      tagline: "Optimisation de marges",
      result: "+12% Visibilité",
      resultType: "metric",
      desc: "Dashboard Looker pour l'optimisation des marges fournisseurs.",
      problem: "Manque de visibilité claire et en temps réel sur la performance et les marges par fournisseur, complexifiant les négociations.",
      solution: "Création d'un Dashboard Looker interactif consolidant les données complexes pour offrir une vue macro et micro de la rentabilité fournisseur.",
      impact: "Facilitation des décisions stratégiques avec un accès instantané aux métriques clés d'optimisation des marges.",
      link: "#",
      color: "bg-navy/80"
    },
    {
      id: 4,
      title: "Dashboard LVMH",
      tagline: "Intelligence client via IA",
      result: "Data 100% structurée",
      resultType: "time",
      desc: "Dashboard alimenté par Mistral AI transformant des notes clients brutes en intelligence actionnable.",
      problem: "La collecte d'informations non structurées (mémos vocaux, notes brutes) en boutique rendait impossible l'analyse macro des tendances clients.",
      solution: "Développement d'une web app (Next.js/Supabase) intégrant le LLM Mistral AI pour structurer et catégoriser les retours clients à grande échelle.",
      impact: "Mise à disposition en direct d'indicateurs clés sur les tendances d'achat, débloquant des leviers décisionnels pour les équipes en boutique.",
      link: "https://github.com/antoineMllt1/lvmh-dashboard",
      color: "bg-navy"
    },
    {
      id: 5,
      title: "Three Pillars Capital",
      tagline: "Plateforme Hedge Fund",
      result: "Application Production",
      resultType: "metric",
      desc: "Application sécurisée full-stack pour analyser et gérer des portefeuilles de trading étudiants.",
      problem: "Le suivi de métriques complexes, du journal de trading et des KPIs de plusieurs étudiants exigeait un outil centralisé et très sécurisé.",
      solution: "Conception complète d'un dashboard Next.js avec Supabase et Row Level Security (RLS) pour isoler strictement les portefeuilles des analystes.",
      impact: "Lancement d'une plateforme robuste (production-grade) centralisant le suivi et offrant une UI d'analyse avec Recharts.",
      link: "https://github.com/antoineMllt1/ant-s-hedgefund",
      color: "bg-terracotta"
    }
  ];

  const projectsRef = React.useRef(null);
  const contactRef = React.useRef(null);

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
      <header className="fixed top-0 w-full glass-panel z-40 transition-all duration-300">
        <div className="max-w-6xl mx-auto px-6 h-20 flex items-center justify-between">
          <div className="font-serif text-2xl font-bold tracking-tight text-navy">
            Antoine Millot<span className="text-terracotta">.</span>
          </div>
          <nav className="hidden md:flex gap-8 text-sm font-medium">
            <button onClick={() => scrollToSection(projectsRef)} className="hover:text-terracotta transition-colors">Projets & Impact</button>
            <button className="hover:text-terracotta transition-colors">À propos</button>
            <button 
              onClick={() => scrollToSection(contactRef)} 
              className="bg-navy text-white px-5 py-2.5 rounded-full hover:shadow-lg hover:bg-navy/90 transition-all"
            >
              Me contacter
            </button>
          </nav>
        </div>
      </header>

      {/* Hero Section */}
      <section className="pt-40 pb-20 px-6 max-w-6xl mx-auto min-h-[90vh] flex flex-col justify-center relative">
        <div className="absolute top-1/4 right-10 w-96 h-96 bg-terracotta/5 rounded-full blur-3xl -z-10"></div>
        <div className="absolute bottom-1/4 left-10 w-72 h-72 bg-navy/5 rounded-full blur-3xl -z-10"></div>
        
        <motion.div 
          initial="hidden" 
          animate="visible" 
          variants={staggerContainer}
          className="max-w-4xl"
        >
          <motion.div variants={fadeInUp} className="inline-block mb-6 px-4 py-1.5 rounded-full bg-navy/5 border border-navy/10 text-sm font-medium text-navy/80 tracking-wide">
            Bachelor AI Applied to Business • Eugenia School
          </motion.div>
          
          <motion.h1 variants={fadeInUp} className="font-serif text-5xl md:text-7xl lg:text-8xl font-bold leading-[1.05] tracking-tight mb-8">
            Je résous vos <br className="hidden md:block"/> problèmes business <br/>
            <span className="italic text-terracotta font-medium">grâce à l'IA.</span>
          </motion.h1>
          
          <motion.p variants={fadeInUp} className="text-lg md:text-xl text-navy/70 leading-relaxed mb-12 max-w-2xl font-light">
            Profil hybride : Stratégie terrain & Maîtrise technique. <br className="hidden md:block"/>
            <strong className="font-semibold text-navy">Gain de temps moyen constaté : &gt;90%.</strong> L'automatisation n'est pas qu'une question de code, c'est un levier de croissance.
          </motion.p>
          
          <motion.div variants={fadeInUp} className="flex flex-col sm:flex-row gap-4">
            <button 
              onClick={() => scrollToSection(projectsRef)}
              className="group flex items-center justify-center gap-2 bg-terracotta text-white px-8 py-4 rounded-full font-medium text-lg hover:bg-[#C25A3D] transition-all hover:shadow-[0_8px_20px_rgba(216,112,80,0.3)]"
            >
              Voir mes solutions
              <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
            </button>
            <button 
              onClick={() => scrollToSection(contactRef)}
              className="flex items-center justify-center gap-2 bg-white text-navy border border-navy/20 px-8 py-4 rounded-full font-medium text-lg hover:border-navy/50 transition-all hover:shadow-sm"
            >
              Discuter d'un projet
            </button>
          </motion.div>
        </motion.div>
      </section>

      {/* Quick Scan / Bento Grid */}
      <section className="py-20 bg-white/50 border-y border-navy/5">
        <div className="max-w-6xl mx-auto px-6">
          <motion.div 
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4"
          >
            {/* Langues */}
            <motion.div variants={fadeInUp} className="bg-white p-8 rounded-3xl shadow-sm border border-navy/5 hover:shadow-md transition-shadow group">
              <div className="bg-cream w-12 h-12 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Globe2 className="text-navy w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold mb-2">Bilingue</h3>
              <p className="text-navy/60">Français & Anglais courant pour collaborer à l'international.</p>
            </motion.div>

            {/* Mindset */}
            <motion.div variants={fadeInUp} className="bg-navy text-white p-8 rounded-3xl shadow-lg relative overflow-hidden group">
              <div className="absolute -right-6 -top-6 text-white/10 group-hover:rotate-12 transition-transform">
                <Trophy className="w-32 h-32" />
              </div>
              <div className="bg-white/10 w-12 h-12 rounded-2xl flex items-center justify-center mb-6 relative z-10 backdrop-blur-md border border-white/20">
                <Trophy className="text-white w-6 h-6" />
              </div>
              <h3 className="font-serif text-xl font-bold mb-2 relative z-10">Rugby Haut Niveau</h3>
              <p className="text-white/80 relative z-10">Discipline, résilience et esprit d'équipe forgés sur le terrain.</p>
            </motion.div>

            {/* Stack */}
            <motion.div variants={fadeInUp} className="bg-white p-8 rounded-3xl shadow-sm border border-navy/5 hover:shadow-md transition-shadow lg:col-span-2 flex flex-col justify-between group">
              <div>
                <div className="bg-cream w-12 h-12 rounded-2xl flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                  <Code2 className="text-terracotta w-6 h-6" />
                </div>
                <h3 className="font-serif text-xl font-bold mb-2">Tech Stack Experte</h3>
                <p className="text-navy/60 mb-6">Maîtrise des outils modernes d'IA et d'automatisation pour des déploiements rapides et robustes.</p>
              </div>
              <div className="flex flex-wrap gap-2 mt-auto">
                {['Python', 'n8n', 'Make', 'Mistral AI', 'React', 'OpenAI', 'Looker'].map((tech) => (
                  <span key={tech} className="px-3 py-1 bg-navy/5 rounded-lg text-sm font-medium text-navy/80 hover:bg-navy hover:text-white transition-colors cursor-default">
                    {tech}
                  </span>
                ))}
              </div>
            </motion.div>
            
            {/* Disponibilité */}
            <motion.div variants={fadeInUp} className="bg-terracotta text-white p-8 rounded-3xl shadow-lg lg:col-span-4 flex flex-col md:flex-row md:items-center justify-between gap-6 group">
              <div className="flex items-center gap-6">
                <div className="bg-white/20 w-16 h-16 rounded-2xl flex items-center justify-center backdrop-blur-md border border-white/20 group-hover:-rotate-6 transition-transform">
                  <Calendar className="text-white w-8 h-8" />
                </div>
                <div>
                  <h3 className="font-serif text-2xl font-bold mb-1">Disponibilité : Alternance</h3>
                  <p className="text-white/90">À partir de Septembre 2026. Rythme à convenir.</p>
                </div>
              </div>
              <button 
                onClick={() => scrollToSection(contactRef)}
                className="bg-white text-terracotta px-6 py-3 rounded-full font-medium hover:bg-cream transition-colors whitespace-nowrap"
              >
                Réserver un échange
              </button>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Portfolio Impact-First */}
      <section ref={projectsRef} className="py-32 px-6 max-w-6xl mx-auto">
        <div className="mb-20">
          <motion.span 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-terracotta font-semibold tracking-wider uppercase text-sm mb-3 block"
          >
            Cas d'usage
          </motion.span>
          <motion.h2 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="font-serif text-4xl md:text-5xl font-bold"
          >
            Portfolio <span className="italic text-navy/70">Impact-First</span>.
          </motion.h2>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
          {projects.map((project, index) => (
            <motion.div 
              key={project.id}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ delay: index * 0.1 }}
              className="bg-white rounded-[2rem] p-2 hover:shadow-[0_20px_40px_-15px_rgba(26,34,56,0.1)] transition-all duration-300 group flex flex-col border border-navy/5"
            >
              <div className={`h-48 rounded-[1.5rem] ${project.color} relative overflow-hidden flex flex-col justify-end p-6`}>
                <div className="absolute top-4 right-4 bg-white/20 backdrop-blur-md text-white border border-white/30 px-3 py-1.5 rounded-full text-sm font-bold shadow-sm flex items-center gap-1.5">
                  {project.resultType === 'time' && <Calendar className="w-4 h-4" />}
                  {project.resultType === 'award' && <Trophy className="w-4 h-4" />}
                  {project.resultType === 'metric' && <ChevronRight className="w-4 h-4" />}
                  {project.result}
                </div>
                
                {/* Loom Placeholder text overlay */}
                <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-opacity bg-navy/40 backdrop-blur-sm z-10 cursor-pointer" onClick={() => setSelectedProject(project)}>
                  <span className="bg-white text-navy px-4 py-2 rounded-full font-medium flex items-center gap-2">
                    <ExternalLink className="w-4 h-4" /> Voir le détail
                  </span>
                </div>
                
                <h3 className="font-serif text-2xl font-bold text-white relative z-0">{project.title}</h3>
                <p className="text-white/80 text-sm mt-1 relative z-0">{project.tagline}</p>
              </div>
              
              <div className="p-6 flex flex-col flex-grow">
                <p className="text-navy/70 text-sm mb-6 flex-grow">{project.desc}</p>
                <button 
                  onClick={() => setSelectedProject(project)}
                  className="w-full py-3 bg-navy/5 text-navy font-medium rounded-xl hover:bg-navy/10 transition-colors flex items-center justify-center gap-2"
                >
                  Aperçu détaillé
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
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="font-serif text-3xl md:text-4xl font-bold mb-12"
          >
            Formation d'Excellence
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
              <h4 className="font-bold text-lg">Eugenia School</h4>
              <p className="text-white/70 text-sm">Group Albert School • Bachelor AI Applied to Business</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Chat Interface / Contact */}
      <section ref={contactRef} className="py-32 px-6 max-w-4xl mx-auto">
        <div className="bg-white rounded-[2rem] shadow-xl border border-navy/10 overflow-hidden flex flex-col align-middle h-[600px]">
          
          <div className="bg-navy p-6 flex items-center justify-between text-white">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center border border-white/30 backdrop-blur-md">
                <Bot className="w-6 h-6" />
              </div>
              <div>
                <h3 className="font-bold text-lg">Assistant IA - Antoine</h3>
                <p className="text-white/70 text-sm flex items-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-green-400"></span>
                  En ligne
                </p>
              </div>
            </div>
            <div className="flex gap-3">
              <a href="mailto:contact@antoinemillot.com" className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
                <Mail className="w-5 h-5"/>
              </a>
              <a href="https://linkedin.com/in/antoine-millot" target="_blank" rel="noreferrer" className="p-2 bg-white/10 rounded-full hover:bg-white/20 transition-colors">
                <Linkedin className="w-5 h-5"/>
              </a>
            </div>
          </div>

          <div className="flex-1 bg-cream/50 p-6 overflow-y-auto flex flex-col gap-6">
            <div className="flex gap-4">
              <div className="w-10 h-10 rounded-full bg-navy text-white flex shrink-0 items-center justify-center shadow-md">
                <Bot className="w-5 h-5" />
              </div>
              <div className="bg-white p-4 rounded-2xl rounded-tl-none shadow-sm border border-navy/5 max-w-[85%]">
                <p className="text-navy text-sm md:text-base leading-relaxed">
                  Bonjour ! 👋 Je suis l'assistant virtuel d'Antoine.
                  <br/><br/>
                  Antoine est actuellement à la recherche d'une <strong>alternance stimulante pour Septembre 2026</strong>. Si vous avez des enjeux d'automatisation, d'optimisation de workflows ou d'intégration d'IA dans vos processus métier, c'est exactement son domaine d'expertise !
                  <br/><br/>
                  Comment puis-je vous aider aujourd'hui ?
                </p>
              </div>
            </div>
            
            <div className="flex flex-col gap-3 items-end w-full">
              {['Je veux voir ton CV complet', 'Réserver un appel de 15 min', 'Parler d\'un projet spécifique'].map((msg, i) => (
                <button key={i} className="bg-terracotta text-white px-5 py-2.5 rounded-2xl rounded-tr-none shadow-sm hover:bg-[#C25A3D] transition-colors text-sm font-medium w-fit">
                  {msg}
                </button>
              ))}
            </div>
          </div>

          <div className="p-4 bg-white border-t border-navy/10">
            <div className="flex items-center gap-2 bg-navy/5 rounded-full p-2 pr-4 border border-navy/10 focus-within:border-terracotta/50 focus-within:bg-white transition-all">
              <input 
                type="text" 
                placeholder="Tapez votre message ici..." 
                className="bg-transparent flex-1 px-4 py-2 outline-none text-navy placeholder:text-navy/40"
              />
              <button className="bg-navy text-white p-2.5 rounded-full hover:bg-terracotta transition-colors">
                <Send className="w-4 h-4 ml-0.5" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-cream py-8 border-t border-navy/10 text-center text-navy/60 text-sm">
        <p>© {new Date().getFullYear()} Antoine Millot. Fait avec passion.</p>
      </footer>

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
                <h3 className="font-serif text-4xl font-bold text-white relative z-10 mb-2">{selectedProject.title}</h3>
                <div className="inline-flex items-center gap-2 bg-white text-navy px-4 py-1.5 rounded-full text-sm font-bold w-fit shadow-lg z-10">
                  {selectedProject.resultType === 'time' && <Calendar className="w-4 h-4 text-terracotta" />}
                  {selectedProject.resultType === 'award' && <Trophy className="w-4 h-4 text-terracotta" />}
                  {selectedProject.resultType === 'metric' && <ChevronRight className="w-4 h-4 text-terracotta" />}
                  Résultat : {selectedProject.result}
                </div>
              </div>
              
              <div className="p-8 md:p-10 space-y-8">
                {/* Loom Placeholder */}
                <div className="w-full aspect-video bg-navy/5 rounded-2xl flex items-center justify-center border-2 border-dashed border-navy/20 text-navy/40 mb-8 group hover:bg-navy/10 hover:border-navy/30 transition-all cursor-pointer">
                  <div className="text-center group-hover:scale-105 transition-transform">
                    <ExternalLink className="w-10 h-10 mx-auto mb-3 text-terracotta" />
                    <p className="font-medium">Voir la démo vidéo (Loom)</p>
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                  <div className="bg-cream/50 p-6 rounded-2xl">
                    <h4 className="flex items-center gap-2 font-bold text-navy mb-3">
                      <div className="w-2 h-2 rounded-full bg-red-400"></div> Le Problème
                    </h4>
                    <p className="text-navy/70 text-sm leading-relaxed">{selectedProject.problem}</p>
                  </div>
                  
                  <div className="bg-cream/50 p-6 rounded-2xl">
                    <h4 className="flex items-center gap-2 font-bold text-navy mb-3">
                      <div className="w-2 h-2 rounded-full bg-terracotta"></div> La Solution
                    </h4>
                    <p className="text-navy/70 text-sm leading-relaxed">{selectedProject.solution}</p>
                  </div>
                </div>

                <div className="bg-navy p-6 rounded-2xl text-white">
                  <h4 className="flex items-center gap-2 font-bold mb-3 text-white">
                    <Trophy className="w-5 h-5 text-terracotta" /> Impact Direct
                  </h4>
                  <p className="text-white/80 text-base leading-relaxed">{selectedProject.impact}</p>
                </div>
              </div>
              
              <div className="bg-navy/5 p-6 border-t border-navy/10 flex justify-end gap-4">
                <button 
                  onClick={() => setSelectedProject(null)}
                  className="px-6 py-2.5 text-navy font-medium hover:bg-navy/10 rounded-full transition-colors"
                >
                  Fermer
                </button>
                <a href={selectedProject.link} className="flex items-center gap-2 px-6 py-2.5 bg-terracotta text-white font-medium rounded-full hover:bg-[#C25A3D] transition-colors shadow-md shadow-terracotta/20">
                  <ExternalLink className="w-4 h-4" /> Voir le projet
                </a>
              </div>
            </motion.div>
          </div>
        )}
      </AnimatePresence>
    </div>
  );
}
