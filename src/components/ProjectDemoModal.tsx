import { X, CheckCircle2, MessageCircle, Layers, Cpu, Sparkles } from 'lucide-react';
import { buildWhatsAppUrl, type ShowcaseProject } from '../data/showcaseData';

interface ProjectDemoModalProps {
  project: ShowcaseProject | null;
  onClose: () => void;
}

export function ProjectDemoModal({ project, onClose }: ProjectDemoModalProps) {
  if (!project) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-black/80 backdrop-blur-md"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-2xl glass-panel-glow rounded-3xl overflow-hidden border border-white/15 animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Top Interactive Mockup Banner */}
        <div
          className="relative px-6 pt-6 pb-5 border-b border-white/10"
          style={{
            background: `radial-gradient(circle at 85% 20%, ${project.accentColor}26, rgba(6,10,20,0.95) 70%)`,
          }}
        >
          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar demonstração"
            className="absolute top-4 right-4 w-9 h-9 rounded-xl bg-white/5 hover:bg-white/15 border border-white/10 flex items-center justify-center text-slate-300 hover:text-white transition-colors cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>

          <div className="flex flex-wrap items-center gap-2 mb-3">
            <span
              className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-semibold border"
              style={{
                color: project.accentColor,
                borderColor: `${project.accentColor}55`,
                backgroundColor: `${project.accentColor}1a`,
              }}
            >
              <Sparkles className="w-3 h-3" />
              {project.categoryLabel}
            </span>
            <span className="rounded-full bg-white/8 border border-white/10 px-2.5 py-1 text-[11px] font-mono-num text-slate-300">
              {project.badge}
            </span>
          </div>

          <h3 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight pr-10">
            {project.name}
          </h3>
          <p className="text-sm text-slate-300 mt-2 leading-relaxed">{project.summary}</p>
        </div>

        {/* Body */}
        <div className="p-6 space-y-5 max-h-[68vh] overflow-y-auto">
          {/* Metrics Grid */}
          <div className="grid grid-cols-3 gap-3">
            {project.demoMetrics.map((m) => (
              <div
                key={m.label}
                className="rounded-2xl bg-white/[0.03] border border-white/10 p-3.5 text-center"
              >
                <div className="text-[11px] uppercase tracking-wider text-slate-400">
                  {m.label}
                </div>
                <div
                  className="font-display font-bold text-sm sm:text-base mt-1"
                  style={{ color: project.accentColor }}
                >
                  {m.value}
                </div>
              </div>
            ))}
          </div>

          {/* Features */}
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
              <Layers className="w-3.5 h-3.5 text-cyan-400" />
              O que este projeto entrega na prática
            </div>
            <ul className="space-y-2.5">
              {project.features.map((feat) => (
                <li
                  key={feat}
                  className="flex items-start gap-2.5 text-sm text-slate-200 bg-white/[0.02] border border-white/5 rounded-xl px-3.5 py-2.5"
                >
                  <CheckCircle2
                    className="w-4 h-4 shrink-0 mt-0.5"
                    style={{ color: project.accentColor }}
                  />
                  <span>{feat}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* Tech Stack */}
          <div>
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400 mb-2.5">
              <Cpu className="w-3.5 h-3.5 text-violet-400" />
              Tecnologias Utilizadas
            </div>
            <div className="flex flex-wrap gap-2">
              {project.stack.map((tech) => (
                <span
                  key={tech}
                  className="px-3 py-1 rounded-lg bg-slate-900/90 border border-white/10 text-xs font-mono-num text-cyan-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>

        {/* Footer CTA */}
        <div className="px-6 py-4 bg-black/40 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3">
          <div className="text-xs text-slate-400">
            Quer adaptar uma solução como essa para a sua empresa?
          </div>
          <a
            href={buildWhatsAppUrl(
              `Olá J.A Software! Vi a demonstração do projeto "${project.name}" e gostaria de um orçamento para ${project.whatsappTopic}.`
            )}
            target="_blank"
            rel="noopener noreferrer"
            className="w-full sm:w-auto inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-xl text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-all shadow-lg shadow-emerald-500/25"
          >
            <MessageCircle className="w-4 h-4" />
            Quero um Projeto Assim
          </a>
        </div>
      </div>
    </div>
  );
}
