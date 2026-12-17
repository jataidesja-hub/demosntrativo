import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { MessageCircle } from 'lucide-react';
import {
  BRAND_INFO,
  CHAPTERS,
  buildWhatsAppUrl,
  type BookItem,
  type ChapterId,
  type SystemStyleId,
} from './data/showcaseData';
import { useDriveCatalog } from './services/driveSync';
import { StudioScene3D } from './components/StudioScene3D';
import { FloatingHeader } from './components/FloatingHeader';
import { WalkthroughSections } from './components/sections/WalkthroughSections';
import { MangaRollScrollModal } from './components/MangaRollScrollModal';

gsap.registerPlugin(ScrollTrigger);

export default function App() {
  const [activeChapterId, setActiveChapterId] = useState<ChapterId>('hero');
  const [scrollProgressPct, setScrollProgressPct] = useState<number>(0);
  const [isAutoRoll, setIsAutoRoll] = useState<boolean>(false);

  // Live Google Drive Catalog Sync (Mangá, livros, musicas, roupas)
  const {
    loading: isSyncingDrive,
    mangaSeries,
    books,
    albums,
    garments,
    driveCounts,
    refresh: refreshDrive,
  } = useDriveCatalog();

  // Interactive 3D Showcase States
  const [hoveredBookIndex, setHoveredBookIndex] = useState<number>(0);
  const [bookFlipTrigger, setBookFlipTrigger] = useState<number>(0);
  const [openBook, setOpenBook] = useState<BookItem | null>(null);

  const [activeAlbumIndex, setActiveAlbumIndex] = useState<number>(0);
  const [isMusicPlaying, setIsMusicPlaying] = useState<boolean>(false);

  const [activeGarmentIndex, setActiveGarmentIndex] = useState<number>(0);
  const [activeGarmentColorIndex, setActiveGarmentColorIndex] = useState<number>(0);

  const [activeSystemId, setActiveSystemId] = useState<SystemStyleId>('crm-pix');

  const scrollProgressRef = useRef<number>(0);
  const lenisRef = useRef<Lenis | null>(null);
  const autoRollRef = useRef<boolean>(false);

  useEffect(() => {
    autoRollRef.current = isAutoRoll;
  }, [isAutoRoll]);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.25,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });
    lenisRef.current = lenis;

    const updateActiveChapter = () => {
      const sections = Array.from(
        document.querySelectorAll<HTMLElement>('section[data-chapter-id]')
      );
      const probeY = window.innerHeight * 0.45;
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
          window.scrollBy(0, 1.65);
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
      lenisRef.current.scrollTo(target, { offset: 0, duration: 1.45 });
    } else {
      target.scrollIntoView({ behavior: 'smooth' });
    }
  }, []);

  return (
    <div className="relative min-h-screen bg-[#0b0c0f] text-zinc-100">
      {/* Photorealistic Live 3D World */}
      <StudioScene3D
        scrollProgressRef={scrollProgressRef}
        books={books}
        hoveredBookIndex={hoveredBookIndex}
        bookFlipTrigger={bookFlipTrigger}
        onHoverBook={setHoveredBookIndex}
        onOpenBook={setOpenBook}
        albums={albums}
        activeAlbumIndex={activeAlbumIndex}
        isMusicPlaying={isMusicPlaying}
        onSelectAlbum={setActiveAlbumIndex}
        garments={garments}
        activeGarmentIndex={activeGarmentIndex}
        activeGarmentColorIndex={activeGarmentColorIndex}
        onSelectGarment={setActiveGarmentIndex}
        activeSystemId={activeSystemId}
      />

      {/* Top Glass Header */}
      <FloatingHeader
        activeChapterId={activeChapterId}
        scrollProgressPct={scrollProgressPct}
        isAutoRoll={isAutoRoll}
        onToggleAutoRoll={() => setIsAutoRoll((v) => !v)}
        onJumpToChapter={handleJumpToChapter}
      />

      {/* Right-Edge Chapter Rail (Desktop) */}
      <aside className="hidden xl:flex fixed right-4 top-1/2 -translate-y-1/2 z-40 flex-col gap-2 glass-panel rounded-2xl p-2 border border-white/10">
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
                    ? 'text-white opacity-100'
                    : 'text-zinc-500 opacity-0 group-hover:opacity-100'
                }`}
              >
                {ch.label}
              </span>
              <span
                className={`block rounded-full transition-all ${
                  active
                    ? 'w-2 h-6 bg-[#d6b27c]'
                    : 'w-1.5 h-1.5 bg-zinc-600 group-hover:bg-zinc-300'
                }`}
              />
            </button>
          );
        })}
      </aside>

      {/* Main Scrollable Foreground Controls */}
      <main>
        <WalkthroughSections
          mangaSeries={mangaSeries}
          books={books}
          hoveredBookIndex={hoveredBookIndex}
          onHoverBook={setHoveredBookIndex}
          onOpenBook={setOpenBook}
          onFlipBookPage={() => setBookFlipTrigger((c) => c + 1)}
          albums={albums}
          activeAlbumIndex={activeAlbumIndex}
          isMusicPlaying={isMusicPlaying}
          onSelectAlbum={setActiveAlbumIndex}
          onMusicPlayingChange={setIsMusicPlaying}
          garments={garments}
          activeGarmentIndex={activeGarmentIndex}
          activeGarmentColorIndex={activeGarmentColorIndex}
          onSelectGarment={setActiveGarmentIndex}
          onSelectGarmentColor={setActiveGarmentColorIndex}
          activeSystemId={activeSystemId}
          onSelectSystemId={setActiveSystemId}
          onJumpToChapter={handleJumpToChapter}
          driveCounts={driveCounts}
          isSyncingDrive={isSyncingDrive}
          onRefreshDrive={refreshDrive}
        />
      </main>

      {/* Fullscreen 3D Roll-Scroll Colorized Manga Cinema Reader */}
      <MangaRollScrollModal
        book={openBook}
        allVolumes={books}
        onSwitchVolume={setOpenBook}
        onClose={() => setOpenBook(null)}
      />

      {/* Floating WhatsApp Pill */}
      <a
        href={buildWhatsAppUrl(
          'Olá J.A Software! Vi sua demonstração 3D e gostaria de conversar.'
        )}
        target="_blank"
        rel="noopener noreferrer"
        className="fixed bottom-4 right-4 z-50 glass-panel rounded-full px-4 py-2.5 flex items-center gap-2.5 hover:-translate-y-0.5 transition-transform border border-white/15"
      >
        <span className="w-2 h-2 rounded-full bg-emerald-400" />
        <span className="text-xs font-semibold text-white hidden sm:inline">
          {BRAND_INFO.brandName}
        </span>
        <span className="hidden sm:inline text-white/15">|</span>
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-zinc-200">
          <MessageCircle className="w-3.5 h-3.5 text-emerald-400" />
          {BRAND_INFO.whatsappDisplay}
        </span>
      </a>
    </div>
  );
}
