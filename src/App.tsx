import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MessageCircle } from 'lucide-react';
import {
  BRAND_INFO,
  CHAPTERS,
  buildWhatsAppUrl,
  type ChapterId,
  type ShowcaseProject,
} from './data/showcaseData';
import { StudioScene3D } from './components/StudioScene3D';
import { FloatingHeader } from './components/FloatingHeader';
import { ProjectDemoModal } from './components/ProjectDemoModal';
import { HeroAndSitesSection } from './components/sections/HeroAndSitesSection';
import { SystemsAndIptvSection } from './components/sections/SystemsAndIptvSection';
import { SimulatorAndFooterSection } from './components/sections/SimulatorAndFooterSection';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [activeChapterId, setActiveChapterId] = useState<ChapterId>('hero');
  const [scrollProgressPct, setScrollProgressPct] = useState<number>(0);
  const [isAutoRoll, setIsAutoRoll] = useState<boolean>(false);
  const [selectedProject, setSelectedProject] = useState<ShowcaseProject | null>(null);

  const scrollProgressRef = useRef<number>(0);
  const lenisRef = useRef<Lenis | null>(null);
  const autoRollRef = useRef<boolean>(false);

  useEffect(() => {
    autoRollRef.current = isAutoRoll;
  }, [isAutoRoll]);

  // Initialize Lenis smooth scroll + GSAP ScrollTrigger sync + active chapter tracking
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    const updateActiveChapter = () => {
      const sections = Array.from(
        document.querySelectorAll<HTMLElement>('section[data-chapter-id]')
      );
      const probeY = window.innerHeight * 0.4;
      for (const sec of sections) {
        const rect = sec.getBoundingClientRect();
        if (rect.top <= probeY && rect.bottom >= probeY) {
          const id = sec.getAttribute('data-chapter-id') as ChapterId | null;
          if (id) setActiveChapterId(id);
          break;
        }
      }
    };

    const handleScroll = () => {
      ScrollTrigger.update();
      const maxScroll = Math.max(
        1,
        document.documentElement.scrollHeight - window.innerHeight
      );
      const progress = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      scrollProgressRef.current = progress;
      setScrollProgressPct(progress * 100);
      updateActiveChapter();
    };

    lenis.on('scroll', handleScroll);
    window.addEventListener('scroll', handleScroll, { passive: true });
    updateActiveChapter();

    // Stop auto-roll automatically if user touches wheel/touch
    const stopAutoOnUserInput = () => {
      if (autoRollRef.current) setIsAutoRoll(false);
    };
    window.addEventListener('wheel', stopAutoOnUserInput, { passive: true });
    window.addEventListener('touchstart', stopAutoOnUserInput, { passive: true });

    const raf = (time: number) => {
      lenis.raf(time * 1000);
      if (autoRollRef.current) {
        const maxScroll = Math.max(
          1,
          document.documentElement.scrollHeight - window.innerHeight
        );
        if (window.scrollY >= maxScroll - 4) {
          setIsAutoRoll(false);
        } else {
          window.scrollBy(0, 1.45);
        }
      }
    };

    gsap.ticker.add(raf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(raf);
      window.removeEventListener('scroll', handleScroll);
      window.removeEventListener('wheel', stopAutoOnUserInput);
      window.removeEventListener('touchstart', stopAutoOnUserInput);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const handleJumpToChapter = useCallback((id: ChapterId) => {
    setIsAutoRoll(false);
    const target = document.getElementById(id);
    if (!target) return;
    if (lenisRef.current) {
      lenisRef.current.scrollTo(target, { offset: -16, duration: 1.25 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  const activeChapterIndex =
    CHAPTERS.find((c) => c.id === activeChapterId)?.index ?? 0;

  return (
    <div className="relative min-h-screen bg-[#05070e] text-slate-100">
      {/* Fixed 3D WebGL Scrollytelling Studio Background */}
      <StudioScene3D
        scrollProgressRef={scrollProgressRef}
        activeChapterIndex={activeChapterIndex}
      />

      {/* Top Glass Header */}
      <FloatingHeader
        activeChapterId={activeChapterId}
        scrollProgressPct={scrollProgressPct}
        isAutoRoll={isAutoRoll}
        onToggleAutoRoll={() => setIsAutoRoll((v) => !v)}
        onJumpToChapter={handleJumpToChapter}
      />

      {/* Right Side Vertical Chapter Rail (Desktop) */}
      <aside className="hidden xl:flex fixed right-5 top-1/2 -translate-y-1/2 z-40 flex-col gap-2 glass-panel rounded-2xl p-2 border border-white/10">
        {CHAPTERS.map((ch) => {
          const active = ch.id === activeChapterId;
          return (
            <button
              key={ch.id}
              type="button"
              onClick={() => handleJumpToChapter(ch.id)}
              title={ch.label}
              className="group flex items-center justify-end gap-2 px-1.5 py-1 cursor-pointer"
            >
              <span
                className={`text-[10px] font-mono-num uppercase tracking-wider transition-all ${
                  active
                    ? 'text-cyan-200 opacity-100'
                    : 'text-slate-400 opacity-0 group-hover:opacity-100'
                }`}
              >
                {ch.label}
              </span>
              <span
                className={`block rounded-full transition-all ${
                  active
                    ? 'w-2.5 h-6 bg-gradient-to-b from-cyan-400 to-violet-500 shadow-lg shadow-cyan-400/50'
                    : 'w-2 h-2 bg-slate-600 group-hover:bg-slate-300'
                }`}
              />
            </button>
          );
        })}
      </aside>

      {/* Main Scrollable Foreground Content */}
      <main className="relative z-10">
        <HeroAndSitesSection
          onJumpToChapter={handleJumpToChapter}
          onSelectProject={setSelectedProject}
        />
        <SystemsAndIptvSection onSelectProject={setSelectedProject} />
        <SimulatorAndFooterSection />
      </main>

      {/* Interactive Project Demonstration Modal */}
      <ProjectDemoModal
        project={selectedProject}
        onClose={() => setSelectedProject(null)}
      />

      {/* Persistent Floating J.A Software WhatsApp Pill */}
      <a
        href={buildWhatsAppUrl(
          'Olá J.A Software! Vi sua demonstração 3D e gostaria de falar sobre sites, sistemas ou IPTV.'
        )}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-4 right-4 z-50 glass-panel-glow rounded-full px-4 py-2.5 flex items-center gap-2.5 hover:-translate-y-1 transition-transform border border-emerald-400/35"
      >
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse" />
        <span className="text-xs font-semibold text-white hidden sm:inline">
          {BRAND_INFO.brandName}
        </span>
        <span className="hidden sm:inline text-white/20">|</span>
        <span className="inline-flex items-center gap-1.5 text-xs font-bold text-emerald-300">
          <MessageCircle className="w-3.5 h-3.5" />
          {BRAND_INFO.whatsappDisplay}
        </span>
      </a>
    </div>
  );
}
