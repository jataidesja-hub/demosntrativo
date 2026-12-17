import { useEffect, useRef, useState } from 'react';
import {
  BookOpen,
  ChevronLeft,
  ChevronRight,
  ExternalLink,
  Loader2,
  X,
} from 'lucide-react';
import type { BookItem } from '../data/showcaseData';

interface PdfFlipbookModalProps {
  book: BookItem | null;
  onClose: () => void;
}

export function PdfFlipbookModal({ book, onClose }: PdfFlipbookModalProps) {
  const [pageIndex, setPageIndex] = useState(0); // 0-based spread left page (0, 2, 4...)
  const [totalPages, setTotalPages] = useState(2);
  const [loadingPdf, setLoadingPdf] = useState(false);
  const [pdfError, setPdfError] = useState<string | null>(null);
  const [flipDirection, setFlipDirection] = useState<'next' | 'prev' | null>(null);

  const leftCanvasRef = useRef<HTMLCanvasElement>(null);
  const rightCanvasRef = useRef<HTMLCanvasElement>(null);
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  const pdfDocRef = useRef<any>(null);

  // Reset and load real PDF via pdfjs-dist when opening a Google Drive PDF
  useEffect(() => {
    if (!book) return;
    setPageIndex(0);
    setPdfError(null);
    pdfDocRef.current = null;

    if (book.source !== 'drive' || !book.pdfUrl) {
      setTotalPages(Math.max(2, book.demoPages?.length ?? 2));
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
        });
        const pdf = await loadingTask.promise;
        if (cancelled) return;
        pdfDocRef.current = pdf;
        setTotalPages(pdf.numPages);
        setLoadingPdf(false);
      } catch (err) {
        if (cancelled) return;
        setPdfError(
          err instanceof Error
            ? err.message
            : 'Não foi possível carregar o PDF diretamente.'
        );
        setLoadingPdf(false);
      }
    })();

    return () => {
      cancelled = true;
    };
  }, [book]);

  // Render current 2-page PDF spread onto crisp canvases
  useEffect(() => {
    if (!book || book.source !== 'drive' || !pdfDocRef.current || loadingPdf) return;
    let cancelled = false;

    const renderPageToCanvas = async (
      pageNum: number,
      canvas: HTMLCanvasElement | null
    ) => {
      if (!canvas) return;
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      if (pageNum > pdfDocRef.current.numPages) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }

      try {
        const page = await pdfDocRef.current.getPage(pageNum);
        if (cancelled) return;
        const viewport = page.getViewport({ scale: 1.45 });
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvasContext: ctx, viewport }).promise;
      } catch {
        // ignore aborted render
      }
    };

    renderPageToCanvas(pageIndex + 1, leftCanvasRef.current);
    renderPageToCanvas(pageIndex + 2, rightCanvasRef.current);

    return () => {
      cancelled = true;
    };
  }, [book, pageIndex, loadingPdf]);

  // Keyboard arrow support
  useEffect(() => {
    if (!book) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') handleNext();
      if (e.key === 'ArrowLeft') handlePrev();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  });

  if (!book) return null;

  const canPrev = pageIndex > 0;
  const canNext = pageIndex + 2 < totalPages;

  const handleNext = () => {
    if (!canNext) return;
    setFlipDirection('next');
    setTimeout(() => {
      setPageIndex((p) => Math.min(totalPages - 1, p + 2));
      setFlipDirection(null);
    }, 180);
  };

  const handlePrev = () => {
    if (!canPrev) return;
    setFlipDirection('prev');
    setTimeout(() => {
      setPageIndex((p) => Math.max(0, p - 2));
      setFlipDirection(null);
    }, 180);
  };

  const leftDemo = book.demoPages?.[pageIndex];
  const rightDemo = book.demoPages?.[pageIndex + 1];

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-3 sm:p-6 bg-black/85 backdrop-blur-lg"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="w-full max-w-5xl glass-panel-glow rounded-3xl overflow-hidden border border-amber-400/30 flex flex-col max-h-[92vh]"
      >
        {/* Header Bar */}
        <div className="px-5 py-3.5 border-b border-white/10 flex items-center justify-between gap-3 bg-black/50">
          <div className="flex items-center gap-3 min-w-0">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 border border-white/15"
              style={{ backgroundColor: `${book.coverColor}` }}
            >
              <BookOpen className="w-4 h-4" style={{ color: book.accentColor }} />
            </div>
            <div className="truncate">
              <h3 className="font-display font-bold text-sm sm:text-base text-white truncate">
                {book.title}
              </h3>
              <div className="text-[11px] font-mono-num text-slate-400">
                {book.source === 'drive' ? 'PDF Real · Google Drive' : 'Prévia Interativa 3D'} ·
                Páginas {pageIndex + 1}–{Math.min(totalPages, pageIndex + 2)} de {totalPages}
              </div>
            </div>
          </div>

          <div className="flex items-center gap-2 shrink-0">
            {book.source === 'drive' && (
              <a
                href={`https://drive.google.com/file/d/${book.id}/view`}
                target="_blank"
                rel="noopener noreferrer"
                className="hidden sm:inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/8 hover:bg-white/15 text-xs text-slate-200 border border-white/10"
              >
                <ExternalLink className="w-3.5 h-3.5" />
                Abrir no Drive
              </a>
            )}
            <button
              type="button"
              onClick={onClose}
              className="w-9 h-9 rounded-xl bg-white/8 hover:bg-white/15 text-slate-200 flex items-center justify-center cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>

        {/* Realistic Open 2-Page Physical Book Spread */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-8 flex items-center justify-center bg-[radial-gradient(ellipse_at_center,_#161b2e_0%,_#05070e_80%)]">
          {loadingPdf ? (
            <div className="flex flex-col items-center gap-3 py-16 text-slate-300">
              <Loader2 className="w-8 h-8 animate-spin text-amber-400" />
              <span className="text-sm font-mono-num">
                Carregando páginas reais do PDF...
              </span>
            </div>
          ) : pdfError ? (
            <div className="text-center max-w-md py-12 space-y-4">
              <p className="text-sm text-rose-300">{pdfError}</p>
              <a
                href={`https://drive.google.com/file/d/${book.id}/preview`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-amber-400 text-slate-950 font-bold text-xs"
              >
                <ExternalLink className="w-4 h-4" />
                Visualizar PDF no Google Drive
              </a>
            </div>
          ) : (
            <div
              className="w-full max-w-4xl rounded-xl p-2 sm:p-3 shadow-[0_30px_80px_rgba(0,0,0,0.85)] transition-transform duration-200"
              style={{
                backgroundColor: book.coverColor,
                transform:
                  flipDirection === 'next'
                    ? 'perspective(1400px) rotateY(-6deg)'
                    : flipDirection === 'prev'
                    ? 'perspective(1400px) rotateY(6deg)'
                    : 'perspective(1400px) rotateY(0deg)',
              }}
            >
              <div className="grid grid-cols-1 md:grid-cols-2 bg-[#f5efe4] rounded-lg overflow-hidden shadow-inner relative min-h-[420px] sm:min-h-[520px]">
                {/* Center Spine Shadow */}
                <div className="hidden md:block pointer-events-none absolute inset-y-0 left-1/2 -translate-x-1/2 w-10 z-10 bg-gradient-to-r from-black/15 via-black/25 to-black/10" />

                {book.source === 'drive' ? (
                  <>
                    <div className="p-3 sm:p-5 flex items-center justify-center border-b md:border-b-0 md:border-r border-stone-300/60 bg-[#f6f1e7]">
                      <canvas
                        ref={leftCanvasRef}
                        className="max-w-full max-h-[60vh] h-auto shadow-sm rounded-sm"
                      />
                    </div>
                    <div className="p-3 sm:p-5 flex items-center justify-center bg-[#f3ede2]">
                      {pageIndex + 2 <= totalPages ? (
                        <canvas
                          ref={rightCanvasRef}
                          className="max-w-full max-h-[60vh] h-auto shadow-sm rounded-sm"
                        />
                      ) : (
                        <div className="text-xs font-mono-num text-stone-400">
                          Fim do documento
                        </div>
                      )}
                    </div>
                  </>
                ) : (
                  <>
                    {/* Left Demo Book Page */}
                    <div className="p-6 sm:p-10 flex flex-col justify-between text-stone-800 border-b md:border-b-0 md:border-r border-stone-300/70 bg-[#f7f2e8]">
                      <div>
                        <div className="text-[10px] font-mono-num uppercase tracking-widest text-stone-500 mb-3">
                          {book.title}
                        </div>
                        <h4 className="font-serif text-xl sm:text-2xl font-bold text-stone-900 leading-snug">
                          {leftDemo?.heading || book.title}
                        </h4>
                        <div
                          className="w-12 h-0.5 my-4"
                          style={{ backgroundColor: book.coverColor }}
                        />
                        <p className="text-sm leading-relaxed text-stone-700">
                          {leftDemo?.body}
                        </p>
                        {leftDemo?.note && (
                          <div className="mt-5 p-3 rounded-lg bg-amber-900/10 border border-amber-900/20 text-xs text-stone-700">
                            {leftDemo.note}
                          </div>
                        )}
                      </div>
                      <div className="text-[11px] font-mono-num text-stone-400 pt-6">
                        Página {pageIndex + 1}
                      </div>
                    </div>

                    {/* Right Demo Book Page */}
                    <div className="p-6 sm:p-10 flex flex-col justify-between text-stone-800 bg-[#f3ede2]">
                      {rightDemo ? (
                        <div>
                          <div className="text-[10px] font-mono-num uppercase tracking-widest text-stone-500 mb-3">
                            {book.author || 'Edição Interativa'}
                          </div>
                          <h4 className="font-serif text-xl sm:text-2xl font-bold text-stone-900 leading-snug">
                            {rightDemo.heading}
                          </h4>
                          <div
                            className="w-12 h-0.5 my-4"
                            style={{ backgroundColor: book.coverColor }}
                          />
                          <p className="text-sm leading-relaxed text-stone-700">
                            {rightDemo.body}
                          </p>
                        </div>
                      ) : (
                        <div className="flex items-center justify-center h-full text-xs text-stone-400 font-mono-num">
                          Fim da amostra · Envie seus PDFs no Drive
                        </div>
                      )}
                      <div className="text-[11px] font-mono-num text-stone-400 text-right pt-6">
                        Página {Math.min(totalPages, pageIndex + 2)}
                      </div>
                    </div>
                  </>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Bottom Flip Controls */}
        <div className="px-5 py-3.5 border-t border-white/10 bg-black/60 flex items-center justify-between gap-3">
          <button
            type="button"
            disabled={!canPrev}
            onClick={handlePrev}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-white/10 hover:bg-white/20 disabled:opacity-30 text-white cursor-pointer disabled:cursor-not-allowed"
          >
            <ChevronLeft className="w-4 h-4" />
            Página Anterior
          </button>

          <span className="text-xs font-mono-num text-slate-400 hidden sm:inline">
            Use as setas ← → ou clique para folhear
          </span>

          <button
            type="button"
            disabled={!canNext}
            onClick={handleNext}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 disabled:opacity-30 text-slate-950 cursor-pointer disabled:cursor-not-allowed"
          >
            Próxima Página
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
