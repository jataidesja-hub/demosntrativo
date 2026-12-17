import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  ArrowDown,
  ArrowUpRight,
  Globe,
  Layers,
  MessageCircle,
  Sparkles,
  Tv,
  Box,
} from 'lucide-react';
import {
  BRAND_INFO,
  SITE_PROJECTS,
  buildWhatsAppUrl,
  type ChapterId,
  type ShowcaseProject,
} from '../../data/showcaseData';
import { AvatarTiltCard } from '../AvatarTiltCard';

interface HeroAndSitesSectionProps {
  onJumpToChapter: (id: ChapterId) => void;
  onSelectProject: (project: ShowcaseProject) => void;
}

export function HeroAndSitesSection({
  onJumpToChapter,
  onSelectProject,
}: HeroAndSitesSectionProps) {
  const [siteFilter, setSiteFilter] = useState<'all' | '3d' | 'site'>('all');

  const filteredSites = SITE_PROJECTS.filter((p) =>
    siteFilter === 'all' ? true : p.category === siteFilter
  );

  return (
    <>
      {/* ==================== CHAPTER 0: HERO 3D ==================== */}
      <section
        id="hero"
        data-chapter-id="hero"
        className="relative min-h-screen flex items-center pt-28 pb-20 px-4 sm:px-6"
      >
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
          {/* Left Copy Column */}
          <motion.div
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-7 space-y-6"
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-cyan-500/10 border border-cyan-400/30 px-4 py-1.5 text-xs font-semibold text-cyan-200 backdrop-blur-md">
              <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
              <span>{BRAND_INFO.brandName} · Demonstração Interativa em 3D</span>
            </div>

            <h1 className="font-display text-4xl sm:text-5xl xl:text-6xl font-bold tracking-tight text-white leading-[1.06]">
              Criação de{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-violet-400 bg-clip-text text-transparent">
                Sites 3D
              </span>
              ,{' '}
              <span className="bg-gradient-to-r from-violet-300 to-fuchsia-400 bg-clip-text text-transparent">
                Sistemas Sob Medida
              </span>{' '}
              e{' '}
              <span className="bg-gradient-to-r from-emerald-300 to-cyan-300 bg-clip-text text-transparent">
                IPTV 4K
              </span>
            </h1>

            <p className="text-base sm:text-lg text-slate-300/90 max-w-2xl leading-relaxed">
              Role a página para explorar o ecossistema real da{' '}
              <strong className="text-white">{BRAND_INFO.brandName}</strong> em cena 3D:
              experiências interativas com roll-scroll, lojas PWA, sistemas corporativos de
              frotas e finanças, além da assinatura do meu{' '}
              <strong className="text-emerald-300">IPTV 4K sem travamentos</strong>.
            </p>

            {/* Primary CTA Buttons */}
            <div className="flex flex-wrap items-center gap-3 pt-1">
              <button
                type="button"
                onClick={() => onJumpToChapter('sites')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl font-bold text-sm bg-gradient-to-r from-cyan-400 to-sky-500 hover:from-cyan-300 hover:to-sky-400 text-slate-950 shadow-xl shadow-cyan-500/25 transition-all cursor-pointer"
              >
                <Layers className="w-4 h-4" />
                Explorar Projetos Reais
              </button>

              <button
                type="button"
                onClick={() => onJumpToChapter('iptv')}
                className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl font-bold text-sm bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border border-emerald-400/40 backdrop-blur-md transition-all cursor-pointer"
              >
                <Tv className="w-4 h-4 text-emerald-400" />
                Ver Planos IPTV 4K
              </button>

              <a
                href={buildWhatsAppUrl(
                  'Olá J.A Software! Quero fazer um orçamento ou testar o IPTV 4K.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3.5 rounded-2xl font-semibold text-sm bg-white/5 hover:bg-white/10 text-slate-200 border border-white/12 backdrop-blur-md transition-all"
              >
                <MessageCircle className="w-4 h-4 text-emerald-400" />
                {BRAND_INFO.whatsappDisplay}
              </a>
            </div>

            {/* Quick Proof Stats */}
            <div className="grid grid-cols-3 gap-3 pt-4 max-w-xl">
              {[
                { val: '14+', label: 'Projetos Reais', color: 'text-cyan-300' },
                { val: '3D + PWA', label: 'WebGL & Mobile', color: 'text-violet-300' },
                { val: '4K HDR', label: 'IPTV Anti-Freeze', color: 'text-emerald-300' },
              ].map((stat) => (
                <div
                  key={stat.label}
                  className="glass-panel rounded-2xl px-4 py-3 border border-white/10"
                >
                  <div className={`font-display font-bold text-xl sm:text-2xl ${stat.color}`}>
                    {stat.val}
                  </div>
                  <div className="text-[11px] text-slate-400 mt-0.5">{stat.label}</div>
                </div>
              ))}
            </div>
          </motion.div>

          {/* Right Column: Custom 3D Avatar generated from User's Photos */}
          <motion.div
            initial={{ opacity: 0, scale: 0.94, y: 20 }}
            animate={{ opacity: 1, scale: 1, y: 0 }}
            transition={{ duration: 0.85, delay: 0.15, ease: [0.22, 1, 0.36, 1] }}
            className="lg:col-span-5 flex justify-center lg:justify-end"
          >
            <div className="w-full max-w-[390px] animate-subtle-float">
              <AvatarTiltCard
                imageSrc="/avatar/hero-3d.jpg"
                badgeText="Avatar 3D · Criador"
                title={`${BRAND_INFO.creatorName} · ${BRAND_INFO.brandName}`}
                subtitle="Desenvolvedor Full-Stack de Sites 3D, Sistemas Corporativos, Automações WhatsApp/PIX e Streaming IPTV 4K."
                accent="cyan"
              />
            </div>
          </motion.div>
        </div>

        {/* Scroll Down Cue */}
        <button
          type="button"
          onClick={() => onJumpToChapter('sites')}
          className="hidden md:flex items-center gap-2 absolute bottom-6 left-1/2 -translate-x-1/2 text-xs text-slate-400 hover:text-cyan-300 transition-colors cursor-pointer"
        >
          <span className="font-mono-num uppercase tracking-widest">
            Role para navegar em 3D
          </span>
          <ArrowDown className="w-4 h-4 animate-bounce text-cyan-400" />
        </button>
      </section>

      {/* ==================== CHAPTER 1: SITES & EXPERIÊNCIAS 3D ==================== */}
      <section
        id="sites"
        data-chapter-id="sites"
        className="relative min-h-screen py-24 px-4 sm:px-6 flex items-center"
      >
        <div className="max-w-7xl mx-auto w-full">
          {/* Header + Filters */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div className="max-w-2xl">
              <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-widest text-sky-400 mb-3">
                <Globe className="w-4 h-4" />
                <span>Capítulo 02 · Criação de Sites, Portais & 3D</span>
              </div>
              <h2 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
                Sites que impressionam nos{' '}
                <span className="text-cyan-300">primeiros 3 segundos</span>
              </h2>
              <p className="text-slate-300/90 mt-3 text-sm sm:text-base leading-relaxed">
                Baseado nos projetos reais já entregues: de apresentações 3D com roll-scroll
                cinematográfico até lojas PWA instaláveis, portais imobiliários e guias
                comerciais com mapa vivo.
              </p>
            </div>

            {/* Category Filter Pills */}
            <div className="inline-flex items-center gap-1.5 glass-panel p-1.5 rounded-2xl self-start">
              {[
                { id: 'all' as const, label: 'Todos (6)' },
                { id: '3d' as const, label: '3D Roll-Scroll' },
                { id: 'site' as const, label: 'Lojas & Portais' },
              ].map((tab) => (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setSiteFilter(tab.id)}
                  className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                    siteFilter === tab.id
                      ? 'bg-cyan-500/25 text-cyan-200 border border-cyan-400/40'
                      : 'text-slate-400 hover:text-white border border-transparent'
                  }`}
                >
                  {tab.label}
                </button>
              ))}
            </div>
          </div>

          {/* Projects Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {filteredSites.map((project, idx) => (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.06 }}
                onClick={() => onSelectProject(project)}
                className="group glass-panel rounded-3xl p-6 flex flex-col justify-between cursor-pointer hover:border-cyan-400/40 transition-all duration-300 hover:-translate-y-1.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border"
                      style={{
                        color: project.accentColor,
                        borderColor: `${project.accentColor}45`,
                        backgroundColor: `${project.accentColor}15`,
                      }}
                    >
                      {project.category === '3d' ? (
                        <Box className="w-3 h-3" />
                      ) : (
                        <Globe className="w-3 h-3" />
                      )}
                      {project.categoryLabel}
                    </span>
                    <span className="text-[11px] font-mono-num text-slate-400">
                      {project.highlightMetric}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-white group-hover:text-cyan-200 transition-colors">
                    {project.name}
                  </h3>
                  <p className="text-sm text-slate-300/85 mt-2.5 leading-relaxed">
                    {project.summary}
                  </p>

                  {/* Tech Chips */}
                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {project.stack.slice(0, 4).map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/8 text-[11px] font-mono-num text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-white/8 flex items-center justify-between">
                  <span className="text-xs font-semibold text-cyan-300 group-hover:text-cyan-200">
                    Abrir Demonstração
                  </span>
                  <div className="w-8 h-8 rounded-xl bg-white/5 group-hover:bg-cyan-500/20 border border-white/10 group-hover:border-cyan-400/40 flex items-center justify-center text-slate-300 group-hover:text-cyan-200 transition-all">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
