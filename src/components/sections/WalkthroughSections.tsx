import { useState } from 'react';
import {
  ArrowDown,
  BookOpen,
  Check,
  Cloud,
  Cpu,
  Disc3,
  ExternalLink,
  Github,
  MessageCircle,
  PlayCircle,
  RefreshCw,
  Send,
  ShieldCheck,
  Shirt,
  Tv,
  Wifi,
  Zap,
} from 'lucide-react';
import {
  BRAND_INFO,
  GARMENT_COLORS,
  IPTV_DEVICES,
  IPTV_PLANS,
  QUICK_ORDER_STYLES,
  SYSTEM_STYLES,
  buildWhatsAppUrl,
  type AlbumItem,
  type BookItem,
  type ChapterId,
  type GarmentItem,
  type MangaSeriesGroup,
  type SystemStyleId,
} from '../../data/showcaseData';
import { MusicPlayerPanel } from '../MusicPlayerPanel';

export interface WalkthroughSectionsProps {
  mangaSeries: MangaSeriesGroup[];
  books: BookItem[];
  hoveredBookIndex: number;
  onHoverBook: (index: number) => void;
  onOpenBook: (book: BookItem) => void;
  onFlipBookPage: () => void;
  albums: AlbumItem[];
  activeAlbumIndex: number;
  isMusicPlaying: boolean;
  onSelectAlbum: (index: number) => void;
  onMusicPlayingChange: (playing: boolean) => void;
  garments: GarmentItem[];
  activeGarmentIndex: number;
  activeGarmentColorIndex: number;
  onSelectGarment: (index: number) => void;
  onSelectGarmentColor: (index: number) => void;
  activeSystemId: SystemStyleId;
  onSelectSystemId: (id: SystemStyleId) => void;
  onJumpToChapter: (id: ChapterId) => void;
  driveCounts: { books: number; albums: number; garments: number };
  isSyncingDrive: boolean;
  onRefreshDrive: () => void;
}

export function WalkthroughSections({
  mangaSeries,
  books,
  hoveredBookIndex,
  onHoverBook,
  onOpenBook,
  onFlipBookPage,
  albums,
  activeAlbumIndex,
  isMusicPlaying,
  onSelectAlbum,
  onMusicPlayingChange,
  garments,
  activeGarmentIndex,
  activeGarmentColorIndex,
  onSelectGarment,
  onSelectGarmentColor,
  activeSystemId,
  onSelectSystemId,
  onJumpToChapter,
  driveCounts,
  isSyncingDrive,
  onRefreshDrive,
}: WalkthroughSectionsProps) {
  const [iptvScreens, setIptvScreens] = useState<1 | 2>(1);
  const [selectedSeriesId, setSelectedSeriesId] = useState<string>('all');
  const [orderStyleId, setOrderStyleId] = useState<string>(QUICK_ORDER_STYLES[0].id);
  const [clientName, setClientName] = useState('');
  const [clientNote, setClientNote] = useState('');

  const visibleBooks =
    selectedSeriesId === 'all'
      ? books
      : mangaSeries.find((s) => s.id === selectedSeriesId)?.chapters ?? books;

  const safeBookIdx = Math.min(Math.max(0, hoveredBookIndex), Math.max(0, books.length - 1));
  const activeBook = books[safeBookIdx] ?? books[0];

  const safeGarmentIdx = Math.min(
    Math.max(0, activeGarmentIndex),
    Math.max(0, garments.length - 1)
  );
  const activeGarment = garments[safeGarmentIdx] ?? garments[0];
  const activeGarmentColor = GARMENT_COLORS[activeGarmentColorIndex] ?? GARMENT_COLORS[0];

  const activeSystem =
    SYSTEM_STYLES.find((s) => s.id === activeSystemId) ?? SYSTEM_STYLES[0];
  const selectedOrder =
    QUICK_ORDER_STYLES.find((o) => o.id === orderStyleId) ?? QUICK_ORDER_STYLES[0];

  const buildOrderMessage = () =>
    [
      `Olá ${BRAND_INFO.brandName}! Vi sua demonstração 3D e gostaria de conversar:`,
      `• Estilo escolhido: ${selectedOrder.label}`,
      `• Prazo estimado: ${selectedOrder.eta}`,
      clientName.trim() ? `• Nome/Empresa: ${clientName.trim()}` : null,
      clientNote.trim() ? `• Detalhes: ${clientNote.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n');

  return (
    <div className="relative z-10 pointer-events-none">
      {/* ==================== CAPÍTULO 0: CLOSE-UP NO ROSTO -> AFASTAMENTO ==================== */}
      <section
        id="hero"
        data-chapter-id="hero"
        className="min-h-[125vh] flex items-center px-5 sm:px-10 pt-28 pb-20"
      >
        <div className="max-w-7xl mx-auto w-full">
          <div className="max-w-md w-full pointer-events-auto glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="text-[11px] font-mono-num uppercase tracking-widest text-[#d6b27c]">
                {BRAND_INFO.brandName} · Galeria 3D
              </div>
              <button
                type="button"
                onClick={onRefreshDrive}
                title="Sincronizar pastas livros, musicas e roupas do Google Drive"
                className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-white/6 hover:bg-white/12 border border-white/10 text-[10px] font-mono-num text-zinc-300 cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${isSyncingDrive ? 'animate-spin' : ''}`} />
                Sincronizar Drive
              </button>
            </div>

            <h1 className="font-display text-3xl sm:text-4xl font-bold text-white leading-[1.1] tracking-tight">
              Sites em 3D, Sistemas Sob Medida &{' '}
              <span className="text-[#d6b27c]">IPTV 4K</span>
            </h1>

            <p className="text-sm text-zinc-300 leading-relaxed">
              Role a página: a câmera afasta do meu rosto e eu caminho pela galeria apresentando
              estilos reais de projetos — estante de mangás em 3D com cor e roll-scroll, discos
              musicais que tocam ao vivo, showroom de roupas reais, sistemas e meu IPTV 4K.
            </p>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onJumpToChapter('biblioteca')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl font-bold text-xs sm:text-sm bg-white hover:bg-zinc-200 text-zinc-950 transition-all cursor-pointer"
              >
                <ArrowDown className="w-4 h-4" />
                Iniciar Caminhada
              </button>

              <button
                type="button"
                onClick={() => onJumpToChapter('iptv')}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-xl font-semibold text-xs sm:text-sm bg-white/8 hover:bg-white/14 text-white border border-white/12 transition-all cursor-pointer"
              >
                <Tv className="w-4 h-4 text-[#d6b27c]" />
                Planos IPTV 4K
              </button>
            </div>

            <div className="pt-3 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-num text-zinc-400">
              <span className="inline-flex items-center gap-1.5">
                <Cloud className="w-3.5 h-3.5 text-[#d6b27c]" />
                {driveCounts.books} Mangás/PDFs · {driveCounts.albums} Álbuns ·{' '}
                {driveCounts.garments} Roupas
              </span>
              <a
                href={BRAND_INFO.driveRootUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-zinc-300 hover:text-white"
              >
                Pasta Drive <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== CAPÍTULO 1: ESTANTE DE MANGÁS 3D (COLORIDO + ROLL-SCROLL + DIMENSÃO) ==================== */}
      <section
        id="biblioteca"
        data-chapter-id="biblioteca"
        className="min-h-[120vh] flex items-center px-5 sm:px-10 py-20"
      >
        <div className="max-w-7xl mx-auto w-full flex justify-start">
          <div className="max-w-md w-full pointer-events-auto glass-panel rounded-3xl p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-widest text-[#d6b27c]">
                <BookOpen className="w-4 h-4" />
                <span>Mangás 3D · Cor & Dimensão</span>
              </div>
              <a
                href={BRAND_INFO.driveFolders.manga}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[10px] font-mono-num text-zinc-400 hover:text-white"
              >
                Pasta Mangá <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              Mangás com cor ao vivo, movimento Roll-Scroll e 3D
            </h2>

            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              Aproxime o mouse de qualquer volume na estante 3D para ver a capa à frente e clique
              para abrir o leitor cinematográfico: o sistema{' '}
              <strong className="text-white">colore as páginas P&B em tempo real</strong>, extrai
              camadas de profundidade 3D e anima cada cena no Roll-Scroll.
            </p>

            {/* Series Filter Tabs (auto-populated from Mangá subfolders like Tomo) */}
            {mangaSeries.length > 0 && (
              <div className="flex flex-wrap gap-1.5">
                <button
                  type="button"
                  onClick={() => setSelectedSeriesId('all')}
                  className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                    selectedSeriesId === 'all'
                      ? 'bg-white text-zinc-950 border-white'
                      : 'bg-black/40 text-zinc-400 border-white/10 hover:text-white'
                  }`}
                >
                  Todos ({books.length})
                </button>
                {mangaSeries.map((s) => (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => setSelectedSeriesId(s.id)}
                    className={`px-2.5 py-1 rounded-lg text-[11px] font-semibold border cursor-pointer ${
                      selectedSeriesId === s.id
                        ? 'bg-white text-zinc-950 border-white'
                        : 'bg-black/40 text-zinc-400 border-white/10 hover:text-white'
                    }`}
                  >
                    {s.name} ({s.chapters.length})
                  </button>
                ))}
              </div>
            )}

            <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
              {visibleBooks.map((bk) => {
                const globalIdx = books.findIndex((item) => item.id === bk.id);
                const active = globalIdx === safeBookIdx;
                return (
                  <div
                    key={bk.id}
                    onMouseEnter={() => {
                      if (globalIdx >= 0) onHoverBook(globalIdx);
                    }}
                    onClick={() => onOpenBook(bk)}
                    className={`px-3.5 py-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      active
                        ? 'bg-white/10 border-[#d6b27c]/55 text-white'
                        : 'bg-black/35 border-white/8 text-zinc-300 hover:bg-white/5'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-semibold truncate">{bk.title}</div>
                      <div className="text-[10px] text-zinc-400 truncate">
                        {bk.seriesName
                          ? `${bk.seriesName} · Cor + Roll-Scroll 3D`
                          : bk.source === 'drive'
                          ? 'Mangá PDF · Google Drive'
                          : bk.author || 'Amostra 3D'}
                      </div>
                    </div>
                    <span className="text-[10px] font-mono-num px-2 py-0.5 rounded-md bg-white/10 text-[#d6b27c] shrink-0">
                      Ler 3D
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-2 pt-1">
              {activeBook && (
                <button
                  type="button"
                  onClick={() => onOpenBook(activeBook)}
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-white hover:bg-zinc-200 text-zinc-950 transition-all cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Abrir Mangá em 3D Colorido
                </button>
              )}
              <button
                type="button"
                onClick={onFlipBookPage}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white/8 hover:bg-white/14 text-white border border-white/10 transition-all cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-[#d6b27c]" />
                Folhear
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== CAPÍTULO 2: MÚSICA, DISCOS & PLAYER ==================== */}
      <section
        id="musica"
        data-chapter-id="musica"
        className="min-h-[120vh] flex items-center px-5 sm:px-10 py-20"
      >
        <div className="max-w-7xl mx-auto w-full flex justify-end">
          <div className="max-w-md w-full pointer-events-auto glass-panel rounded-3xl p-6 sm:p-7 space-y-4">
            <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-widest text-[#d6b27c]">
              <Disc3 className="w-4 h-4" />
              <span>Estúdio Musical · Discos & Álbuns</span>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              Álbuns em disco que abrem e tocam ao vivo
            </h2>

            <MusicPlayerPanel
              albums={albums}
              activeAlbumIndex={activeAlbumIndex}
              isPlaying={isMusicPlaying}
              onSelectAlbum={onSelectAlbum}
              onPlayingChange={onMusicPlayingChange}
              driveAlbumsCount={driveCounts.albums}
            />
          </div>
        </div>
      </section>

      {/* ==================== CAPÍTULO 3: LOJA DE ROUPAS 3D ==================== */}
      <section
        id="moda"
        data-chapter-id="moda"
        className="min-h-[120vh] flex items-center px-5 sm:px-10 py-20"
      >
        <div className="max-w-7xl mx-auto w-full flex justify-start">
          <div className="max-w-md w-full pointer-events-auto glass-panel rounded-3xl p-6 sm:p-7 space-y-4">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-widest text-[#d6b27c]">
                <Shirt className="w-4 h-4" />
                <span>Showroom Moda 3D</span>
              </div>
              <a
                href={BRAND_INFO.driveFolders.roupas}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[10px] font-mono-num text-zinc-400 hover:text-white"
              >
                Pasta roupas <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              Fotos reais de roupas em visualização 3D
            </h2>

            <p className="text-xs sm:text-sm text-zinc-300 leading-relaxed">
              {driveCounts.garments > 0
                ? `${driveCounts.garments} peça(s) carregada(s) do seu Google Drive com relevo 3D automático e giro 360°.`
                : 'Envie imagens reais na pasta "roupas" do Drive: cada peça ganha relevo 3D automático no pedestal giratório e aparece na arara ao fundo.'}
            </p>

            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 max-h-36 overflow-y-auto">
              {garments.map((g, idx) => {
                const active = idx === safeGarmentIdx;
                return (
                  <button
                    key={g.id}
                    type="button"
                    onClick={() => onSelectGarment(idx)}
                    className={`p-2 rounded-xl text-left border transition-all cursor-pointer flex items-center gap-2 ${
                      active
                        ? 'bg-white/12 border-[#d6b27c]/55 text-white'
                        : 'bg-black/35 border-white/8 text-zinc-300 hover:bg-white/6'
                    }`}
                  >
                    {g.imageUrl ? (
                      <img
                        src={g.imageUrl}
                        alt={g.name}
                        className="w-8 h-8 rounded-lg object-cover shrink-0 border border-white/15"
                      />
                    ) : (
                      <Shirt className="w-4 h-4 text-[#d6b27c] shrink-0" />
                    )}
                    <span className="text-[11px] font-semibold truncate">{g.name}</span>
                  </button>
                );
              })}
            </div>

            {activeGarment.source === 'demo' && (
              <div>
                <div className="flex items-center justify-between text-[11px] font-mono-num text-zinc-400 mb-2">
                  <span>COR DO TECIDO:</span>
                  <span className="text-white font-semibold">{activeGarmentColor.name}</span>
                </div>
                <div className="flex items-center gap-2.5">
                  {GARMENT_COLORS.map((col, idx) => {
                    const active = idx === activeGarmentColorIndex;
                    return (
                      <button
                        key={col.id}
                        type="button"
                        onClick={() => onSelectGarmentColor(idx)}
                        title={col.name}
                        className={`w-8 h-8 rounded-full border-2 transition-all cursor-pointer ${
                          active ? 'scale-110 border-white' : 'border-white/20 opacity-80 hover:opacity-100'
                        }`}
                        style={{ backgroundColor: col.hex }}
                      />
                    );
                  })}
                </div>
              </div>
            )}

            <div className="rounded-2xl bg-black/45 border border-white/8 p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-semibold text-white truncate">{activeGarment.name}</div>
                <div className="text-[11px] text-zinc-400 mt-0.5">{activeGarment.tag}</div>
              </div>
              <div className="font-mono-num font-bold text-sm text-[#d6b27c] shrink-0">
                {activeGarment.price}
              </div>
            </div>

            <a
              href={buildWhatsAppUrl(
                `Olá J.A Software! Gostei do Showroom de Roupas 3D ("${activeGarment.name}"). Quero montar uma loja assim!`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold bg-white hover:bg-zinc-200 text-zinc-950 transition-all"
            >
              <MessageCircle className="w-4 h-4 text-emerald-700" />
              Quero Uma Loja 3D Assim
            </a>
          </div>
        </div>
      </section>

      {/* ==================== CAPÍTULO 4: SISTEMAS SOB MEDIDA ==================== */}
      <section
        id="sistemas"
        data-chapter-id="sistemas"
        className="min-h-[120vh] flex items-center px-5 sm:px-10 py-20"
      >
        <div className="max-w-7xl mx-auto w-full flex justify-end">
          <div className="max-w-lg w-full pointer-events-auto glass-panel rounded-3xl p-6 sm:p-7 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-widest text-[#d6b27c]">
              <Cpu className="w-4 h-4" />
              <span>Sistemas Web & Dashboards</span>
            </div>

            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white leading-tight">
              Sistemas que automatizam vendas, PIX e gestão
            </h2>

            <div className="flex flex-wrap gap-1.5">
              {SYSTEM_STYLES.map((s) => {
                const active = s.id === activeSystemId;
                return (
                  <button
                    key={s.id}
                    type="button"
                    onClick={() => onSelectSystemId(s.id)}
                    className={`px-3 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                      active
                        ? 'bg-white text-zinc-950 border-white'
                        : 'bg-black/35 border-white/10 text-zinc-400 hover:text-white'
                    }`}
                  >
                    {s.id === 'crm-pix'
                      ? 'CRM & PIX'
                      : s.id === 'delivery-loja'
                      ? 'Loja PWA'
                      : 'ERP & Mapas'}
                  </button>
                );
              })}
            </div>

            <div>
              <div className="text-sm font-bold text-white">{activeSystem.title}</div>
              <p className="text-xs sm:text-sm text-zinc-300 mt-1 leading-relaxed">
                {activeSystem.desc}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {activeSystem.kpis.map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-xl bg-black/45 border border-white/8 p-3 text-center"
                >
                  <div className="text-[10px] uppercase text-zinc-400">{kpi.label}</div>
                  <div className="font-mono-num font-bold text-sm sm:text-base text-white mt-1">
                    {kpi.value}
                  </div>
                </div>
              ))}
            </div>

            <ul className="space-y-1.5">
              {activeSystem.highlights.map((h) => (
                <li key={h} className="flex items-center gap-2 text-xs text-zinc-200">
                  <Check className="w-3.5 h-3.5 text-[#d6b27c] shrink-0" />
                  <span>{h}</span>
                </li>
              ))}
            </ul>

            <a
              href={buildWhatsAppUrl(
                `Olá J.A Software! Tenho interesse em desenvolver um sistema sob medida no estilo "${activeSystem.title}".`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-xl text-xs sm:text-sm font-bold bg-white hover:bg-zinc-200 text-zinc-950 transition-all"
            >
              <MessageCircle className="w-4 h-4 text-emerald-700" />
              Orçar Sistema Sob Medida
            </a>
          </div>
        </div>
      </section>

      {/* ==================== CAPÍTULO 5: VENDA DO MEU IPTV 4K ==================== */}
      <section
        id="iptv"
        data-chapter-id="iptv"
        className="min-h-[130vh] flex flex-col justify-center px-5 sm:px-10 py-24"
      >
        <div className="max-w-7xl mx-auto w-full space-y-8">
          <div className="max-w-xl pointer-events-auto glass-panel-glow rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-widest text-[#d6b27c]">
              <Tv className="w-4 h-4" />
              <span>Meu IPTV 4K · Home Theater Anti-Travamento</span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white leading-tight">
              Cinema, séries e esportes em 4K sem travar
            </h2>

            <p className="text-sm text-zinc-300 leading-relaxed">
              +100.000 conteúdos entre canais ao vivo 4K/FHD, filmes lançamentos, séries e todos os
              esportes. Ativação em 5 minutos com suporte humano direto no WhatsApp.
            </p>

            <div className="flex flex-wrap gap-1.5">
              {IPTV_DEVICES.map((dev) => (
                <span
                  key={dev}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/45 border border-white/10 text-[11px] text-zinc-200"
                >
                  <Wifi className="w-3 h-3 text-[#d6b27c]" />
                  {dev}
                </span>
              ))}
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-1">
              <a
                href={buildWhatsAppUrl(
                  'Olá! Quero pedir meu TESTE GRÁTIS de 4 horas do IPTV 4K para testar na minha TV/celular.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 rounded-xl text-xs sm:text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-zinc-950 transition-all"
              >
                <PlayCircle className="w-4 h-4" />
                Pedir Teste Grátis 4h
              </a>

              <div className="inline-flex p-1 rounded-xl bg-black/50 border border-white/12">
                <button
                  type="button"
                  onClick={() => setIptvScreens(1)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    iptvScreens === 1
                      ? 'bg-white text-zinc-950'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  1 Tela
                </button>
                <button
                  type="button"
                  onClick={() => setIptvScreens(2)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    iptvScreens === 2
                      ? 'bg-white text-zinc-950'
                      : 'text-zinc-400 hover:text-white'
                  }`}
                >
                  2 Telas
                </button>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 pointer-events-auto">
            {IPTV_PLANS.map((plan) => {
              const price = iptvScreens === 1 ? plan.price1Screen : plan.price2Screens;
              const perMonth = (price / plan.months).toFixed(2).replace('.', ',');
              const msg = `Olá J.A Software! Quero assinar o IPTV 4K — Plano ${plan.name} (${plan.cycleLabel}) para ${iptvScreens} ${
                iptvScreens === 1 ? 'tela' : 'telas'
              } por R$ ${price},00.`;

              return (
                <div
                  key={plan.id}
                  className={`rounded-3xl p-5 flex flex-col justify-between transition-all hover:-translate-y-1 ${
                    plan.popular ? 'glass-panel-glow' : 'glass-panel'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h3 className="font-display text-lg font-bold text-white">{plan.name}</h3>
                      <span className="text-[11px] font-mono-num text-zinc-400">
                        {plan.cycleLabel}
                      </span>
                    </div>

                    {plan.savingsBadge && (
                      <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-semibold bg-white/8 text-[#d6b27c] border border-[#d6b27c]/30 mb-3">
                        <ShieldCheck className="w-3 h-3" />
                        {plan.savingsBadge}
                      </div>
                    )}

                    <div className="flex items-baseline gap-1 pb-3 mb-3 border-b border-white/10">
                      <span className="text-xs text-zinc-400">R$</span>
                      <span className="font-mono-num text-3xl font-bold text-white">{price}</span>
                      <span className="text-xs text-zinc-400">,00</span>
                      <span className="ml-auto text-[10px] font-mono-num text-[#d6b27c]">
                        {plan.months > 1 ? `R$ ${perMonth}/mês` : `${iptvScreens} tela(s)`}
                      </span>
                    </div>

                    <ul className="space-y-1.5">
                      {plan.perks.map((p) => (
                        <li key={p} className="flex items-start gap-2 text-xs text-zinc-300">
                          <Check className="w-3.5 h-3.5 text-[#d6b27c] shrink-0 mt-0.5" />
                          <span>{p}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <a
                    href={buildWhatsAppUrl(msg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-5 w-full inline-flex items-center justify-center gap-1.5 py-2.5 px-4 rounded-xl text-xs font-bold transition-all ${
                      plan.popular
                        ? 'bg-emerald-500 hover:bg-emerald-400 text-zinc-950'
                        : 'bg-white/10 hover:bg-white hover:text-zinc-950 text-white border border-white/10'
                    }`}
                  >
                    <Zap className="w-3.5 h-3.5" />
                    Assinar no WhatsApp
                  </a>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ==================== CAPÍTULO 6: CONTATO & PEDIDO RÁPIDO ==================== */}
      <section
        id="contato"
        data-chapter-id="contato"
        className="min-h-[105vh] flex items-center px-5 sm:px-10 py-24"
      >
        <div className="max-w-7xl mx-auto w-full flex justify-start">
          <div className="max-w-xl w-full pointer-events-auto glass-panel-glow rounded-3xl p-6 sm:p-8 space-y-5">
            <div className="text-xs font-mono-num uppercase tracking-widest text-[#d6b27c]">
              Final da Galeria · Orçamento Direto
            </div>

            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white leading-tight">
              Qual estilo você quer criar agora?
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              {QUICK_ORDER_STYLES.map((opt) => {
                const active = opt.id === orderStyleId;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => setOrderStyleId(opt.id)}
                    className={`text-left px-3.5 py-2.5 rounded-xl border text-xs transition-all cursor-pointer ${
                      active
                        ? 'bg-white/12 border-[#d6b27c]/60 text-white font-semibold'
                        : 'bg-black/35 border-white/8 text-zinc-300 hover:bg-white/5'
                    }`}
                  >
                    <div>{opt.label}</div>
                    <div className="text-[10px] font-mono-num text-[#d6b27c] mt-0.5">{opt.eta}</div>
                  </button>
                );
              })}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <input
                type="text"
                value={clientName}
                onChange={(e) => setClientName(e.target.value)}
                placeholder="Seu nome ou marca (opcional)"
                className="w-full rounded-xl bg-black/50 border border-white/12 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#d6b27c]/60"
              />
              <input
                type="text"
                value={clientNote}
                onChange={(e) => setClientNote(e.target.value)}
                placeholder="Sua ideia ou aparelho IPTV"
                className="w-full rounded-xl bg-black/50 border border-white/12 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-zinc-500 focus:outline-none focus:border-[#d6b27c]/60"
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={buildWhatsAppUrl(buildOrderMessage())}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-xl text-xs sm:text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-zinc-950 transition-all"
              >
                <Send className="w-4 h-4" />
                Enviar no WhatsApp · {BRAND_INFO.whatsappDisplay}
              </a>
              <a
                href={BRAND_INFO.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-xl text-xs font-semibold bg-white/8 hover:bg-white/14 text-white border border-white/12 transition-all"
              >
                <Github className="w-4 h-4 text-zinc-300" />
                GitHub
              </a>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-zinc-500">
              <span>
                © {new Date().getFullYear()} {BRAND_INFO.brandName}
              </span>
              <span className="font-mono-num">Sites 3D · Sistemas · IPTV 4K</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
