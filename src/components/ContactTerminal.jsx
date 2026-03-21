import React, { useState } from 'react';
import { motion } from 'framer-motion';
import { Send, Mail, Linkedin, Shield, Radio, Wrench, Terminal } from 'lucide-react';

export default function ContactTerminal({ content, contactRef, onContactVisit }) {
  const [auditForm, setAuditForm] = useState({ task: '', time: '', email: '' });
  const [auditSubmitted, setAuditSubmitted] = useState(false);

  return (
    <>
      {/* Terminal Section */}
      <section ref={contactRef} className="py-20 px-6 max-w-6xl mx-auto" id="comms">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-px w-8 bg-gold" />
          <span className="font-mono text-[10px] text-gold tracking-[0.3em] uppercase">
            {content.title}
          </span>
          <div className="h-px flex-1 bg-gold/10" />
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Secure Channel Chat */}
          <div className="bg-void-50 rounded-xl border border-white/5 overflow-hidden flex flex-col min-h-[500px]">
            <div className="bg-void-200 border-b border-white/5 p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-declassified/10 flex items-center justify-center border border-declassified/20">
                  <Terminal className="w-4 h-4 text-declassified" />
                </div>
                <div>
                  <h3 className="font-mono text-sm font-bold text-white">{content.chatTitle}</h3>
                  <p className="font-mono text-[10px] text-declassified flex items-center gap-1.5">
                    <span className="w-1.5 h-1.5 rounded-full bg-declassified animate-pulse" />
                    {content.chatStatus}
                  </p>
                </div>
              </div>
              <div className="flex gap-2">
                <a href="mailto:contact@antoinemillot.com" className="p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors border border-white/5">
                  <Mail className="w-4 h-4 text-white/40" />
                </a>
                <a href="https://linkedin.com/in/antoine-millot" target="_blank" rel="noreferrer" className="p-2 bg-white/5 rounded-lg hover:bg-white/10 transition-colors border border-white/5">
                  <Linkedin className="w-4 h-4 text-white/40" />
                </a>
              </div>
            </div>

            <div className="flex-1 p-5 overflow-y-auto flex flex-col gap-4 bg-void/50">
              {/* Bot message */}
              <div className="flex gap-3">
                <div className="w-8 h-8 rounded-lg bg-gold/10 flex shrink-0 items-center justify-center border border-gold/20">
                  <Shield className="w-4 h-4 text-gold" />
                </div>
                <div className="bg-void-50 border border-white/5 p-3 rounded-xl rounded-tl-none max-w-[85%]">
                  <p className="text-white/60 text-sm font-mono">{content.welcome}</p>
                </div>
              </div>

              {/* Suggestions */}
              <div className="flex flex-col gap-2 items-end">
                {content.suggestions.map((msg, i) => (
                  <button
                    key={i}
                    className="bg-gold/10 text-gold border border-gold/20 px-4 py-2 rounded-xl rounded-tr-none font-mono text-xs hover:bg-gold/20 transition-colors text-right"
                  >
                    {msg}
                  </button>
                ))}
              </div>
            </div>

            <div className="p-3 bg-void-50 border-t border-white/5">
              <div className="flex items-center gap-2 bg-void border border-white/5 rounded-xl p-1.5 focus-within:border-gold/30 transition-all">
                <input
                  type="text"
                  placeholder={content.placeholder}
                  className="bg-transparent flex-1 px-3 py-2 outline-none font-mono text-sm text-white placeholder:text-white/20"
                  onFocus={onContactVisit}
                />
                <button className="bg-gold text-void p-2 rounded-lg hover:bg-gold-100 transition-colors">
                  <Send className="w-4 h-4" />
                </button>
              </div>
              <p className="font-mono text-[8px] text-white/15 text-center mt-1.5 tracking-[0.2em] uppercase">
                {content.send}
              </p>
            </div>
          </div>

          {/* Right: Field Report */}
          <div className="bg-void-50 rounded-xl border border-white/5 overflow-hidden flex flex-col min-h-[500px]">
            <div className="bg-void-200 border-b border-white/5 p-4">
              <div className="flex items-center gap-3">
                <div className="w-9 h-9 rounded-lg bg-gold/10 flex items-center justify-center border border-gold/20">
                  <Wrench className="w-4 h-4 text-gold" />
                </div>
                <div>
                  <h3 className="font-mono text-sm font-bold text-white">{content.auditTitle}</h3>
                  <p className="font-mono text-[10px] text-white/30">{content.auditSub}</p>
                </div>
              </div>
            </div>

            <div className="flex-1 p-5" onClick={onContactVisit}>
              {auditSubmitted ? (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-12 flex flex-col items-center justify-center h-full"
                >
                  <div className="w-16 h-16 bg-declassified/10 rounded-full flex items-center justify-center mb-4 border border-declassified/20">
                    <Radio className="w-8 h-8 text-declassified" />
                  </div>
                  <h3 className="font-mono text-lg font-bold text-declassified mb-2">{content.success}</h3>
                </motion.div>
              ) : (
                <div className="space-y-5">
                  <div className="space-y-1.5">
                    <label className="font-mono text-[9px] tracking-[0.2em] text-gold/40 uppercase">{content.fieldTask}</label>
                    <textarea
                      value={auditForm.task}
                      onChange={(e) => setAuditForm({ ...auditForm, task: e.target.value })}
                      placeholder={content.fieldTaskPlaceholder}
                      className="w-full bg-void border border-white/5 rounded-xl p-3 focus:border-gold/30 transition-colors min-h-[130px] outline-none font-mono text-sm text-white placeholder:text-white/15"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="font-mono text-[9px] tracking-[0.2em] text-gold/40 uppercase">{content.fieldTime}</label>
                      <input
                        type="number"
                        value={auditForm.time}
                        onChange={(e) => setAuditForm({ ...auditForm, time: e.target.value })}
                        placeholder="5"
                        className="w-full bg-void border border-white/5 rounded-xl p-3 focus:border-gold/30 transition-colors outline-none font-mono text-sm text-white placeholder:text-white/15"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="font-mono text-[9px] tracking-[0.2em] text-gold/40 uppercase">{content.fieldEmail}</label>
                      <input
                        type="email"
                        value={auditForm.email}
                        onChange={(e) => setAuditForm({ ...auditForm, email: e.target.value })}
                        placeholder="agent@corp.com"
                        className="w-full bg-void border border-white/5 rounded-xl p-3 focus:border-gold/30 transition-colors outline-none font-mono text-sm text-white placeholder:text-white/15"
                      />
                    </div>
                  </div>

                  <button
                    onClick={() => setAuditSubmitted(true)}
                    className="w-full bg-gold text-void py-3.5 rounded-xl font-mono font-bold text-sm tracking-wider hover:bg-gold-100 transition-all hover:-translate-y-0.5 glow-gold mt-2"
                  >
                    {content.cta}
                  </button>
                </div>
              )}
            </div>
          </div>
        </div>
      </section>

      {/* Bottom CTA */}
      <section className="py-16 px-6 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          className="bg-void-50 border border-gold/10 rounded-2xl p-10 text-center relative overflow-hidden"
        >
          <div className="absolute top-0 right-0 w-48 h-48 bg-gold/5 rounded-full blur-[80px]" />
          <div className="absolute bottom-0 left-0 w-36 h-36 bg-gold/5 rounded-full blur-[60px]" />

          <div className="relative z-10">
            <h2 className="font-serif text-3xl md:text-4xl font-bold text-white mb-4">{content.readyTitle}</h2>
            <p className="text-white/40 mb-8 max-w-lg mx-auto font-mono text-sm">{content.readySub}</p>

            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="mailto:contact@antoinemillot.com"
                className="group flex items-center justify-center gap-3 bg-gold text-void px-6 py-3.5 rounded-xl font-mono font-bold text-sm hover:bg-gold-100 transition-all hover:-translate-y-0.5"
              >
                <Mail className="w-4 h-4" />
                {content.email}
              </a>
              <a
                href="https://linkedin.com/in/antoine-millot"
                target="_blank"
                rel="noreferrer"
                className="group flex items-center justify-center gap-3 bg-white/5 text-white border border-white/10 px-6 py-3.5 rounded-xl font-mono font-bold text-sm hover:bg-white/10 transition-all hover:-translate-y-0.5"
              >
                <Linkedin className="w-4 h-4" />
                {content.linkedin}
              </a>
            </div>
          </div>
        </motion.div>
      </section>
    </>
  );
}
