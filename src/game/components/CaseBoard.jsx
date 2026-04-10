import React, { useState } from 'react';
import { motion } from 'framer-motion';
import CaseFile from './CaseFile';

export default function CaseBoard({ projects, lang, content, declassifiedCases, onSelectCase, casesRef }) {
  const [selectedRole, setSelectedRole] = useState('');

  const sortedProjects = [...projects].sort((a, b) => {
    if (selectedRole) {
      if (a.jobRole === selectedRole && b.jobRole !== selectedRole) return -1;
      if (a.jobRole !== selectedRole && b.jobRole === selectedRole) return 1;
    }
    return 0;
  });

  return (
    <section ref={casesRef} className="py-20 px-6 max-w-7xl mx-auto scroll-mt-20">
      {/* Section header */}
      <div className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-6">
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="flex items-center gap-3 mb-3"
          >
            <div className="h-px w-8 bg-gold" />
            <span className="font-mono text-[10px] text-gold tracking-[0.3em] uppercase">
              {content.subtitle}
            </span>
          </motion.div>
          <motion.h2
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.1 }}
            className="font-serif text-3xl md:text-4xl font-bold text-white"
          >
            {content.title}
          </motion.h2>
        </div>

        {/* Filters */}
        <motion.div
          initial={{ opacity: 0, x: 20 }}
          whileInView={{ opacity: 1, x: 0 }}
          viewport={{ once: true }}
          className="flex flex-wrap items-center gap-2 bg-void-50 p-1.5 rounded-xl border border-white/5"
        >
          <span className="font-mono text-[9px] text-gold/40 px-2 tracking-[0.2em]">
            {content.filterLabel}
          </span>
          <button
            onClick={() => setSelectedRole('')}
            className={`px-3 py-1.5 rounded-lg font-mono text-[10px] font-bold tracking-wider transition-all ${
              !selectedRole ? 'bg-gold text-void' : 'text-white/40 hover:text-white/60 hover:bg-white/5'
            }`}
          >
            {content.all}
          </button>
          {Object.entries(content.roles).map(([key, value]) => (
            <button
              key={key}
              onClick={() => setSelectedRole(key)}
              className={`px-3 py-1.5 rounded-lg font-mono text-[10px] font-bold tracking-wider transition-all ${
                selectedRole === key ? 'bg-gold text-void' : 'text-white/40 hover:text-white/60 hover:bg-white/5'
              }`}
            >
              {value}
            </button>
          ))}
        </motion.div>
      </div>

      {/* Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-5">
        {sortedProjects.map((project) => (
          <CaseFile
            key={project.id}
            project={project}
            lang={lang}
            content={content}
            isDeclassified={declassifiedCases.has(project.id)}
            onDeclassify={onSelectCase}
          />
        ))}
      </div>
    </section>
  );
}
