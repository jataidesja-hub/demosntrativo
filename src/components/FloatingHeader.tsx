import { MessageCircle, Play, Pause, Sparkles } from 'lucide-react';
import {
  BRAND_INFO,
  CHAPTERS,
  buildWhatsAppUrl,
  type ChapterId,
} from '../data/showcaseData';

interface FloatingHeaderProps {
  activeChapterId: ChapterId;
  scrollProgressPct: number;
  isAutoRoll: boolean;
  onToggleAutoRoll: () => void;
  onJumpToChapter: (id: ChapterId) => void;
}

export function FloatingHeader({
  activeChapterId,
  scrollProgressPct,
  isAutoRoll,
  onToggleAutoRoll,
  onJumpToChapter,
}: FloatingHeaderProps) {
  return (
    <header className="fixed top-0 inset-x-0 z-50 px-3 sm:px-6 pt-3 pointer-events-none">
      <div className="max-w-7xl mx-auto pointer-events-auto">
        <div className="glass-panel rounded-2xl px-3.5 sm:px-5 py-2.5 flex items-center justify-between gap-3 relative overflow-hidden">
          {/* Top Scroll Progress Beam */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-white/5">
            <div
              className="h-full bg-gradient-to-r from-cyan-400 via-violet-500 to-emerald-400 transition-[width] duration-150"
              style={{ width: `${Math.min(100, Math.max(0, scrollProgressPct))}%` }}
            />
          </div>

          {/* Brand */}
          <button
            type="button"
            onClick={() => onJumpToChapter('hero')}
            className="flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-cyan-500/25 via-violet-500/25 to-emerald-500/20 border border-cyan-400/35 flex items-center justify-center shadow-lg shadow-cyan-500/10 group-hover:scale-105 transition-transform">
              <Sparkles className="w-4 h-4 text-cyan-300" />
            </div>
            <div>
              <div className="font-display font-bold text-sm sm:text-base tracking-tight text-white leading-none">
                {BRAND_INFO.brandName}
              </div>
              <div className="text-[10px] font-mono-num text-cyan-300/80 uppercase tracking-widest mt-0.5">
                Demo 3D · Sites · IPTV
              </div>
            </div>
          </button>

          {/* Desktop Chapter Pills */}
          <nav className="hidden lg:flex items-center gap-1 bg-black/35 border border-white/8 rounded-xl p-1">
            {CHAPTERS.map((ch) => {
              const active = ch.id === activeChapterId;
              return (
                <button
                  key={ch.id}
                  type="button"
                  onClick={() => onJumpToChapter(ch.id)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-medium transition-all cursor-pointer ${
                    active
                      ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/40 shadow-sm shadow-cyan-500/20'
                      : 'text-slate-400 hover:text-white hover:bg-white/5 border border-transparent'
                  }`}
                >
                  {ch.label}
                </button>
              );
            })}
          </nav>

          {/* Actions */}
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onToggleAutoRoll}
              title="Ativar rolagem automática cinematográfica (Auto-Roll)"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                isAutoRoll
                  ? 'bg-violet-500/25 border-violet-400/50 text-violet-200 shadow-lg shadow-violet-500/20'
                  : 'bg-white/5 border-white/10 text-slate-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {isAutoRoll ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Pausar Roll</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-cyan-400" />
                  <span className="hidden sm:inline">Auto-Roll</span>
                </>
              )}
            </button>

            <a
              href={buildWhatsAppUrl(
                'Olá J.A Software! Vi o sistema de demonstração 3D e gostaria de falar sobre um projeto ou plano IPTV.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 transition-all shadow-lg shadow-emerald-500/25"
            >
              <MessageCircle className="w-3.5 h-3.5" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
