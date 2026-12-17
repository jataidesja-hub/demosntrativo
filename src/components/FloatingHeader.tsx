import { MessageCircle, Play, Pause } from 'lucide-react';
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
        <div className="glass-panel rounded-2xl px-4 sm:px-5 py-2.5 flex items-center justify-between gap-3 relative overflow-hidden">
          {/* Subtle Warm Champagne Progress Line */}
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-white/5">
            <div
              className="h-full bg-[#d6b27c] transition-[width] duration-150"
              style={{ width: `${Math.min(100, Math.max(0, scrollProgressPct))}%` }}
            />
          </div>

          {/* Brand */}
          <button
            type="button"
            onClick={() => onJumpToChapter('hero')}
            className="flex items-center gap-2.5 text-left group cursor-pointer"
          >
            <img
              src="/avatar/hero-3d.jpg"
              alt={BRAND_INFO.brandName}
              className="w-8 h-8 rounded-lg object-cover object-top border border-white/15"
            />
            <div>
              <div className="font-display font-bold text-sm sm:text-base tracking-tight text-white leading-none">
                {BRAND_INFO.brandName}
              </div>
              <div className="text-[10px] font-mono-num text-zinc-400 uppercase tracking-widest mt-0.5">
                Studio 3D · Sistemas · IPTV
              </div>
            </div>
          </button>

          {/* Desktop Chapter Nav */}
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
                      ? 'bg-white/12 text-white border border-white/15'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5 border border-transparent'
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
              title="Rolagem automática cinematográfica"
              className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                isAutoRoll
                  ? 'bg-[#d6b27c]/20 border-[#d6b27c]/50 text-[#f3dfc0]'
                  : 'bg-white/5 border-white/10 text-zinc-300 hover:bg-white/10 hover:text-white'
              }`}
            >
              {isAutoRoll ? (
                <>
                  <Pause className="w-3.5 h-3.5" />
                  <span className="hidden sm:inline">Pausar</span>
                </>
              ) : (
                <>
                  <Play className="w-3.5 h-3.5 text-[#d6b27c]" />
                  <span className="hidden sm:inline">Auto-Roll</span>
                </>
              )}
            </button>

            <a
              href={buildWhatsAppUrl(
                'Olá J.A Software! Vi sua demonstração 3D e gostaria de conversar.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl text-xs font-bold bg-white hover:bg-zinc-200 text-zinc-950 transition-all"
            >
              <MessageCircle className="w-3.5 h-3.5 text-emerald-700" />
              <span>WhatsApp</span>
            </a>
          </div>
        </div>
      </div>
    </header>
  );
}
