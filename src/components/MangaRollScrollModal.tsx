import React, { useCallback, useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ExternalLink,
  Layers,
  Loader2,
  Palette,
  Pause,
  Play,
  X,
} from 'lucide-react';
import type { BookItem } from '../data/showcaseData';
import {
  MANGA_COLOR_THEMES,
  processMangaPageArt,
  type MangaColorThemeId,
} from '../utils/mangaColorizer';

interface MangaRollScrollModalProps {
  book: BookItem | null;
  allVolumes: BookItem[];
  onSwitchVolume: (book: BookItem) => void;
  onClose: () => void;
}

type DepthIntensity = 'forte' | 'sutil' | 'flat';

interface PageStageProps {
  pageNumber: number;
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  pdfDoc: any | null;
  imagePageUrl?: string;
  demoPage?: { heading: string; body: string; note?: string };
  colorTheme: MangaColorThemeId;
  depthMode: DepthIntensity;
  scrollContainerRef: React.RefObject<HTMLDivElement | null>;
  onBecomeActive: (pageNum: number) => void;
}

/**
 * Individual 3D Roll-Scroll Manga Page Stage:
 * - Lazy-renders the real PDF page via pdfjs-dist ONLY when approaching viewport (supports 200+ page Tomos smoothly!)
 * - Applies live artistic colorization + extracts a separate 3D foreground ink layer for true parallax depth!
 * - Continuously animates 3D Roll-In / Roll-Out perspective tilt, scale, and mouse parallax!
 */
function MangaPage3DStage({
  pageNumber,
  pdfDoc,
  imagePageUrl,
  demoPage,
  colorTheme,
  depthMode,
  scrollContainerRef,
  onBecomeActive,
}: PageStageProps) {
  const wrapperRef = useRef<HTMLDivElement>(null);
  const stage3dRef = useRef<HTMLDivElement>(null);
  const inkParallaxRef = useRef<HTMLCanvasElement>(null);
  const colorCanvasRef = useRef<HTMLCanvasElement>(null);
  const sourceCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const [isNearViewport, setIsNearViewport] = useState(pageNumber <= 3);
  const [rendered, setRendered] = useState(false);
  const [mouseTilt, setMouseTilt] = useState({ x: 0, y: 0 });
  const scrollTiltRef = useRef(0);

  // Lazy-load observer so huge 200-page manga PDFs stay blazing fast
  useEffect(() => {
    const el = wrapperRef.current;
    const root = scrollContainerRef.current;
    if (!el || !root) return;

    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            setIsNearViewport(true);
            if (entry.intersectionRatio > 0.35) {
              onBecomeActive(pageNumber);
            }
          }
        });
      },
      {
        root,
        rootMargin: '900px 0px 900px 0px',
        threshold: [0.01, 0.4],
      }
    );
    io.observe(el);
    return () => io.disconnect();
  }, [pageNumber, scrollContainerRef, onBecomeActive]);

  // Render PDF page OR image page onto hidden source canvas once near viewport
  useEffect(() => {
    if (!isNearViewport) return;
    if (demoPage) {
      setRendered(true);
      return;
    }

    let cancelled = false;

    const runRender = async () => {
      if (!sourceCanvasRef.current) {
        sourceCanvasRef.current = document.createElement('canvas');
      }
      const srcCanvas = sourceCanvasRef.current;

      if (pdfDoc) {
        try {
          const page = await pdfDoc.getPage(pageNumber);
          if (cancelled) return;
          const viewport = page.getViewport({ scale: 1.35 });
          srcCanvas.width = viewport.width;
          srcCanvas.height = viewport.height;
          const ctx = srcCanvas.getContext('2d', { willReadFrequently: true });
          if (!ctx) return;
          await page.render({ canvasContext: ctx, viewport }).promise;
          if (cancelled) return;
          if (colorCanvasRef.current && inkParallaxRef.current) {
            processMangaPageArt(
              srcCanvas,
              colorCanvasRef.current,
              inkParallaxRef.current,
              colorTheme
            );
          }
          setRendered(true);
        } catch {
          // ignore cancelled render
        }
      } else if (imagePageUrl) {
        const img = new Image();
        img.crossOrigin = 'anonymous';
        img.onload = () => {
          if (cancelled) return;
          const maxW = 1000;
          const scale = Math.min(1, maxW / Math.max(1, img.width));
          srcCanvas.width = Math.round(img.width * scale);
          srcCanvas.height = Math.round(img.height * scale);
          const ctx = srcCanvas.getContext('2d', { willReadFrequently: true });
          if (!ctx) return;
          ctx.drawImage(img, 0, 0, srcCanvas.width, srcCanvas.height);
          if (colorCanvasRef.current && inkParallaxRef.current) {
            processMangaPageArt(
              srcCanvas,
              colorCanvasRef.current,
              inkParallaxRef.current,
              colorTheme
            );
          }
          setRendered(true);
        };
        img.src = imagePageUrl;
      }
    };

    runRender();
    return () => {
      cancelled = true;
    };
  }, [isNearViewport, pdfDoc, imagePageUrl, pageNumber, demoPage, colorTheme]);

  // Re-colorize immediately if user switches color palette on already-rendered pages!
  useEffect(() => {
    if (!rendered || demoPage) return;
    if (sourceCanvasRef.current && colorCanvasRef.current && inkParallaxRef.current) {
      processMangaPageArt(
        sourceCanvasRef.current,
        colorCanvasRef.current,
        inkParallaxRef.current,
        colorTheme
      );
    }
  }, [colorTheme, rendered, demoPage]);

  // Live Scroll-Driven 3D Roll-Scroll Choreography (60fps RAF synced to container scroll)
  useEffect(() => {
    const container = scrollContainerRef.current;
    const wrapper = wrapperRef.current;
    const stage = stage3dRef.current;
    if (!container || !wrapper || !stage) return;

    const updateTransform = () => {
      if (depthMode === 'flat') {
        stage.style.transform = 'none';
        return;
      }
      const cRect = container.getBoundingClientRect();
      const wRect = wrapper.getBoundingClientRect();
      const centerC = cRect.top + cRect.height / 2;
      const centerW = wRect.top + wRect.height / 2;
      const rawDelta = (centerW - centerC) / Math.max(1, cRect.height * 0.72);
      const delta = Math.max(-1.2, Math.min(1.2, rawDelta));
      scrollTiltRef.current = delta;

      const mult = depthMode === 'forte' ? 1 : 0.45;
      const rotX = -delta * 16 * mult + mouseTilt.y * 8 * mult;
      const rotY = mouseTilt.x * 10 * mult;
      const transZ = -Math.abs(delta) * 115 * mult;
      const scale = 1 - Math.abs(delta) * 0.08 * mult;
      const opacity = Math.max(0.35, 1 - Math.abs(delta) * 0.42);

      stage.style.transform = `perspective(1350px) translateZ(${transZ.toFixed(1)}px) rotateX(${rotX.toFixed(2)}deg) rotateY(${rotY.toFixed(2)}deg) scale(${scale.toFixed(3)})`;
      stage.style.opacity = opacity.toFixed(3);
    };

    updateTransform();
    container.addEventListener('scroll', updateTransform, { passive: true });
    return () => container.removeEventListener('scroll', updateTransform);
  }, [depthMode, mouseTilt, scrollContainerRef]);

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (depthMode === 'flat') return;
    const rect = e.currentTarget.getBoundingClientRect();
    const nx = ((e.clientX - rect.left) / rect.width - 0.5) * 2;
    const ny = ((e.clientY - rect.top) / rect.height - 0.5) * 2;
    setMouseTilt({ x: nx, y: -ny });
  };

  const handleMouseLeave = () => setMouseTilt({ x: 0, y: 0 });

  const depthZ = depthMode === 'forte' ? 32 : depthMode === 'sutil' ? 14 : 0;

  return (
    <div
      ref={wrapperRef}
      data-manga-page={pageNumber}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      className="w-full flex flex-col items-center justify-center py-6 sm:py-10 px-2 sm:px-6"
    >
      <div
        ref={stage3dRef}
        style={{
          transformStyle: 'preserve-3d',
          transition: 'transform 110ms ease-out, opacity 140ms ease-out',
        }}
        className="relative w-full max-w-2xl"
      >
        {/* Ambient 3D Shadow Plate behind the page */}
        <div
          className="pointer-events-none absolute -inset-3 rounded-2xl bg-black/75 blur-2xl"
          style={{ transform: 'translateZ(-36px)' }}
        />

        {/* Page Number Pill */}
        <div className="mb-2.5 flex items-center justify-between text-[11px] font-mono-num text-zinc-400 px-1">
          <span>PÁGINA {pageNumber}</span>
          <span>
            {depthMode === 'flat' ? '2D' : depthMode === 'forte' ? '3D CINEMÁTICO' : '3D SUTIL'}
          </span>
        </div>

        {/* Main Colorized Page Container */}
        <div
          className="relative rounded-xl overflow-hidden bg-[#141519] border border-white/12 shadow-[0_32px_90px_rgba(0,0,0,0.85)]"
          style={{ transformStyle: 'preserve-3d' }}
        >
          {demoPage ? (
            <div className="p-8 sm:p-14 min-h-[520px] flex flex-col justify-center bg-[#f4eee2] text-zinc-900">
              <div className="text-[11px] font-mono-num uppercase tracking-widest text-zinc-500 mb-3">
                Amostra 3D Roll-Scroll · Página {pageNumber}
              </div>
              <h4 className="font-display text-2xl sm:text-3xl font-bold mb-4">
                {demoPage.heading}
              </h4>
              <p className="text-sm sm:text-base leading-relaxed text-zinc-700">
                {demoPage.body}
              </p>
              {demoPage.note && (
                <div className="mt-6 p-3.5 rounded-xl bg-amber-900/10 border border-amber-900/20 text-xs text-zinc-700">
                  {demoPage.note}
                </div>
              )}
            </div>
          ) : (
            <div className="relative min-h-[540px] flex items-center justify-center bg-[#121318]">
              {!rendered && (
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-zinc-400">
                  <Loader2 className="w-6 h-6 animate-spin text-[#d6b27c]" />
                  <span className="text-xs font-mono-num">
                    Colorindo e gerando relevo 3D · Pág. {pageNumber}
                  </span>
                </div>
              )}

              {/* Layer 1: Full Colorized Manga Page */}
              <canvas
                ref={colorCanvasRef}
                className={`w-full h-auto block transition-opacity duration-300 ${
                  rendered ? 'opacity-100' : 'opacity-0'
                }`}
              />

              {/* Layer 2: Floating 3D Foreground Ink Parallax Layer (shifts over page for true 3D depth!) */}
              <canvas
                ref={inkParallaxRef}
                style={{
                  transform: `translate3d(${(mouseTilt.x * 10).toFixed(1)}px, ${(
                    -mouseTilt.y * 8 +
                    scrollTiltRef.current * 6
                  ).toFixed(1)}px, ${depthZ}px) scale(${depthMode === 'flat' ? 1 : 1.015})`,
                  transition: 'transform 120ms ease-out',
                }}
                className={`pointer-events-none absolute inset-0 w-full h-full object-contain mix-blend-multiply ${
                  rendered && depthMode !== 'flat' ? 'opacity-90' : 'opacity-0'
                }`}
              />

              {/* Dynamic Studio Lighting Sheen across tilted 3D page */}
              {depthMode !== 'flat' && (
                <div
                  className="pointer-events-none absolute inset-0"
                  style={{
                    background: `radial-gradient(circle 420px at ${50 + mouseTilt.x * 30}% ${
                      45 - mouseTilt.y * 30
                    }%, rgba(255,244,225,0.12), transparent 70%)`,
                  }}
                />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export function MangaRollScrollModal({
  book,
  allVolumes,
  onSwitchVolume,
  onClose,
}: MangaRollScrollModalProps) {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const [pdfDoc, setPdfDoc] = useState<any | null>(null);
  const [totalPages, setTotalPages] = useState(0);
  const [currentPage, setCurrentPage] = useState(1);
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);

  const [colorTheme, setColorTheme] = useState<MangaColorThemeId>('anime-fantasia');
  const [depthMode, setDepthMode] = useState<DepthIntensity>('forte');
  const [isAutoRoll, setIsAutoRoll] = useState(false);

  const scrollContainerRef = useRef<HTMLDivElement | null>(null);

  // Lock background page scroll while reading manga
  useEffect(() => {
    if (!book) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [book]);

  // Load real PDF from Google Drive via /api/stream?id=...
  useEffect(() => {
    if (!book) return;
    setPdfDoc(null);
    setPdfError(null);
    setCurrentPage(1);
    setIsAutoRoll(false);
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTop = 0;
    }

    if (book.imagePages && book.imagePages.length > 0) {
      setTotalPages(book.imagePages.length);
      setLoadingPdf(false);
      return;
    }

    if (book.source !== 'drive' || !book.pdfUrl) {
      setTotalPages(Math.max(1, book.demoPages?.length ?? 2));
      setLoadingPdf(false);
      return;
    }

    let cancelled = false;
    setLoadingPdf(true);

    (async () => {
      try {
        const pdfjsLib = await import('pdfjs-dist');
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`;

        const loadingTask = pdfjsLib.getDocument({
          url: book.pdfUrl!,
          withCredentials: false,
          disableAutoFetch: true,
          disableStream: false,
        });
        const pdf = await loadingTask.promise;
        if (cancelled) return;
        setPdfDoc(pdf);
        setTotalPages(pdf.numPages);
        setLoadingPdf(false);
      } catch (err) {
        if (cancelled) return;
        setPdfError(
          err instanceof Error ? err.message : 'Erro ao carregar o mangá do Google Drive.'
        );
        setLoadingPdf(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [book]);

  // Smooth Cinematic Auto-Roll inside the manga reader
  useEffect(() => {
    if (!isAutoRoll) return;
    let rafId = 0;
    const tick = () => {
      const el = scrollContainerRef.current;
      if (el) {
        if (el.scrollTop + el.clientHeight >= el.scrollHeight - 4) {
          setIsAutoRoll(false);
          return;
        }
        el.scrollTop += 1.85;
      }
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [isAutoRoll]);

  const handleJumpToPage = useCallback((targetPage: number) => {
    const el = scrollContainerRef.current?.querySelector(
      `[data-manga-page="${targetPage}"]`
    ) as HTMLElement | null;
    if (el) {
      el.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setCurrentPage(targetPage);
    }
  }, []);

  if (!book) return null;

  const pageNumbers = Array.from({ length: totalPages }, (_, i) => i + 1);

  return (
    <div className="fixed inset-0 z-[130] bg-[#090a0d] text-zinc-100 flex flex-col">
      {/* Top Cinema Control Bar (Zero Neon) */}
      <div className="px-4 sm:px-6 py-3 border-b border-white/10 bg-[#0e0f13]/95 backdrop-blur-xl flex flex-wrap items-center justify-between gap-3 z-20">
        {/* Left: Manga Title & Volume Switcher */}
        <div className="flex items-center gap-3 min-w-0">
          <div className="w-9 h-9 rounded-xl bg-white/8 border border-white/12 flex items-center justify-center shrink-0">
            <BookOpen className="w-4 h-4 text-[#d6b27c]" />
          </div>
          <div className="min-w-0">
            <div className="text-[10px] font-mono-num uppercase tracking-widest text-[#d6b27c]">
              {book.seriesName || 'Mangá 3D Roll-Scroll'} · Pág. {currentPage}/{totalPages || '…'}
            </div>
            {allVolumes.length > 1 ? (
              <select
                value={book.id}
                onChange={(e) => {
                  const next = allVolumes.find((v) => v.id === e.target.value);
                  if (next) onSwitchVolume(next);
                }}
                className="bg-transparent text-sm font-display font-bold text-white focus:outline-none cursor-pointer max-w-[240px] sm:max-w-md truncate"
              >
                {allVolumes.map((v) => (
                  <option key={v.id} value={v.id} className="bg-[#121318] text-white">
                    {v.title}
                  </option>
                ))}
              </select>
            ) : (
              <h3 className="font-display font-bold text-sm sm:text-base text-white truncate">
                {book.title}
              </h3>
            )}
          </div>
        </div>

        {/* Center/Right: Colorization + 3D Depth + Auto-Roll + Close */}
        <div className="flex flex-wrap items-center gap-2">
          {/* Live Color Palette Switcher */}
          <div className="inline-flex items-center gap-1 p-1 rounded-xl bg-black/50 border border-white/10">
            <Palette className="w-3.5 h-3.5 text-[#d6b27c] ml-1.5 mr-0.5 hidden sm:block" />
            {MANGA_COLOR_THEMES.map((theme) => {
              const active = theme.id === colorTheme;
              return (
                <button
                  key={theme.id}
                  type="button"
                  onClick={() => setColorTheme(theme.id)}
                  className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-[11px] font-semibold cursor-pointer transition-all ${
                    active
                      ? 'bg-white text-zinc-950'
                      : 'text-zinc-400 hover:text-white hover:bg-white/5'
                  }`}
                >
                  <span
                    className="w-2.5 h-2.5 rounded-full border border-black/30 shrink-0"
                    style={{ backgroundColor: theme.swatch }}
                  />
                  <span className="hidden md:inline">{theme.label}</span>
                </button>
              );
            })}
          </div>

          {/* 3D Dimension Intensity Toggle */}
          <button
            type="button"
            onClick={() =>
              setDepthMode((m) => (m === 'forte' ? 'sutil' : m === 'sutil' ? 'flat' : 'forte'))
            }
            className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/8 hover:bg-white/14 border border-white/12 text-xs font-semibold text-white cursor-pointer"
          >
            <Layers className="w-3.5 h-3.5 text-[#d6b27c]" />
            <span>{depthMode === 'forte' ? '3D Forte' : depthMode === 'sutil' ? '3D Sutil' : '2D'}</span>
          </button>

          {/* Auto-Roll Motion Comic Mode */}
          <button
            type="button"
            onClick={() => setIsAutoRoll((v) => !v)}
            className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-bold border cursor-pointer transition-all ${
              isAutoRoll
                ? 'bg-[#d6b27c] text-zinc-950 border-[#d6b27c]'
                : 'bg-white/8 hover:bg-white/14 text-white border-white/12'
            }`}
          >
            {isAutoRoll ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
            <span>{isAutoRoll ? 'Pausar' : 'Auto-Roll'}</span>
          </button>

          <button
            type="button"
            onClick={onClose}
            aria-label="Fechar leitor de mangá"
            className="w-9 h-9 rounded-xl bg-white/10 hover:bg-white/20 text-white flex items-center justify-center cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* Scrollable 3D Roll-Scroll Manga Theater */}
      <div
        ref={scrollContainerRef}
        onWheel={() => {
          if (isAutoRoll) setIsAutoRoll(false);
        }}
        className="flex-1 overflow-y-auto overflow-x-hidden bg-[radial-gradient(ellipse_at_top,_#17181f_0%,_#090a0d_70%)]"
      >
        {loadingPdf ? (
          <div className="min-h-[70vh] flex flex-col items-center justify-center gap-3 text-zinc-300 px-6 text-center">
            <Loader2 className="w-9 h-9 animate-spin text-[#d6b27c]" />
            <div className="font-display text-lg font-bold text-white">
              Carregando {book.title} do Google Drive…
            </div>
            <p className="text-xs text-zinc-400 max-w-md">
              Preparando a colorização ao vivo e camadas de profundidade 3D para leitura em
              Roll-Scroll.
            </p>
          </div>
        ) : pdfError ? (
          <div className="min-h-[70vh] flex flex-col items-center justify-center gap-4 text-center px-6">
            <p className="text-sm text-rose-300 max-w-md">{pdfError}</p>
            <a
              href={`https://drive.google.com/file/d/${book.id}/preview`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-zinc-950 font-bold text-xs"
            >
              <ExternalLink className="w-4 h-4" />
              Abrir Arquivo no Google Drive
            </a>
          </div>
        ) : (
          <div className="max-w-4xl mx-auto py-8 pb-32">
            {pageNumbers.map((pageNum) => (
              <MangaPage3DStage
                key={`${book.id}-${pageNum}`}
                pageNumber={pageNum}
                pdfDoc={pdfDoc}
                imagePageUrl={book.imagePages?.[pageNum - 1]}
                demoPage={book.demoPages?.[pageNum - 1]}
                colorTheme={colorTheme}
                depthMode={depthMode}
                scrollContainerRef={scrollContainerRef}
                onBecomeActive={setCurrentPage}
              />
            ))}
          </div>
        )}
      </div>

      {/* Bottom Quick Page Scrubber Bar */}
      {totalPages > 1 && !loadingPdf && (
        <div className="px-4 sm:px-6 py-2.5 border-t border-white/10 bg-[#0e0f13]/95 backdrop-blur-xl flex items-center gap-4">
          <span className="text-[11px] font-mono-num text-zinc-400 shrink-0">
            Ir para página:
          </span>
          <input
            type="range"
            min={1}
            max={totalPages}
            value={currentPage}
            onChange={(e) => handleJumpToPage(Number(e.target.value))}
            className="flex-1 accent-[#d6b27c] cursor-pointer"
          />
          <span className="text-xs font-mono-num text-white shrink-0">
            {currentPage} / {totalPages}
          </span>
        </div>
      )}
    </div>
  );
}
