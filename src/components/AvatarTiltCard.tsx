import React, { useRef, useState } from 'react';
import { Sparkles, CheckCircle2 } from 'lucide-react';

interface AvatarTiltCardProps {
  imageSrc: string;
  badgeText: string;
  title: string;
  subtitle: string;
  accent?: 'cyan' | 'emerald' | 'violet';
  compact?: boolean;
}

export function AvatarTiltCard({
  imageSrc,
  badgeText,
  title,
  subtitle,
  accent = 'cyan',
  compact = false,
}: AvatarTiltCardProps) {
  const cardRef = useRef<HTMLDivElement>(null);
  const [transform, setTransform] = useState(
    'perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)'
  );
  const [glowPos, setGlowPos] = useState({ x: 50, y: 50 });

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = (e.clientX - rect.left) / rect.width;
    const y = (e.clientY - rect.top) / rect.height;
    const rotY = (x - 0.5) * 18;
    const rotX = (0.5 - y) * 14;
    setTransform(
      `perspective(1000px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale3d(1.02,1.02,1.02)`
    );
    setGlowPos({ x: x * 100, y: y * 100 });
  };

  const handleMouseLeave = () => {
    setTransform('perspective(1000px) rotateX(0deg) rotateY(0deg) scale3d(1,1,1)');
    setGlowPos({ x: 50, y: 50 });
  };

  const accentBorder =
    accent === 'emerald'
      ? 'border-emerald-400/35 shadow-emerald-500/20'
      : accent === 'violet'
      ? 'border-violet-400/35 shadow-violet-500/20'
      : 'border-cyan-400/35 shadow-cyan-500/20';

  const badgeColors =
    accent === 'emerald'
      ? 'bg-emerald-500/15 text-emerald-300 border-emerald-400/30'
      : accent === 'violet'
      ? 'bg-violet-500/15 text-violet-300 border-violet-400/30'
      : 'bg-cyan-500/15 text-cyan-300 border-cyan-400/30';

  const glowColor =
    accent === 'emerald'
      ? 'rgba(16,185,129,0.28)'
      : accent === 'violet'
      ? 'rgba(139,92,246,0.28)'
      : 'rgba(34,211,238,0.28)';

  return (
    <div
      ref={cardRef}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{
        transform,
        transition: 'transform 220ms cubic-bezier(0.22, 1, 0.36, 1)',
      }}
      className={`relative rounded-3xl overflow-hidden bg-[#060913]/90 border ${accentBorder} shadow-2xl select-none`}
    >
      {/* Dynamic cursor spotlight */}
      <div
        className="pointer-events-none absolute inset-0 z-20 transition-opacity duration-300"
        style={{
          background: `radial-gradient(circle 220px at ${glowPos.x}% ${glowPos.y}%, ${glowColor}, transparent 75%)`,
        }}
      />

      {/* Subtle holographic scanline */}
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 z-10 bg-gradient-to-b from-cyan-400/10 to-transparent animate-scanline" />

      {/* Top badge */}
      <div className="absolute top-4 left-4 right-4 z-30 flex items-center justify-between gap-2">
        <span
          className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[11px] font-semibold tracking-wide backdrop-blur-md ${badgeColors}`}
        >
          <Sparkles className="w-3.5 h-3.5" />
          {badgeText}
        </span>
        <span className="inline-flex items-center gap-1 rounded-full bg-black/60 border border-white/10 px-2.5 py-1 text-[10px] font-mono-num text-emerald-300 backdrop-blur-md">
          <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse" />
          3D LIVE
        </span>
      </div>

      {/* 3D Character Image */}
      <div
        className={`relative w-full overflow-hidden bg-[#05070e] ${
          compact ? 'aspect-[4/5] max-h-[420px]' : 'aspect-[3/4] max-h-[520px]'
        }`}
      >
        <img
          src={imageSrc}
          alt={title}
          className="w-full h-full object-cover object-top scale-[1.02]"
        />
        <div className="absolute inset-x-0 bottom-0 h-36 bg-gradient-to-t from-[#05070e] via-[#05070e]/75 to-transparent" />
      </div>

      {/* Footer info */}
      <div className="relative z-30 -mt-12 px-5 pb-5 pt-2">
        <div className="flex items-center gap-2">
          <h3 className="font-display text-lg font-bold text-white tracking-tight">
            {title}
          </h3>
          <CheckCircle2 className="w-4 h-4 text-cyan-400 shrink-0" />
        </div>
        <p className="text-xs text-slate-300/90 mt-1 leading-relaxed">{subtitle}</p>
      </div>
    </div>
  );
}
