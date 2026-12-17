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
  Sparkles,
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
  type SystemStyleId,
} from '../../data/showcaseData';
import { MusicPlayerPanel } from '../MusicPlayerPanel';

export interface WalkthroughSectionsProps {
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
  const [orderStyleId, setOrderStyleId] = useState<string>(QUICK_ORDER_STYLES[0].id);
  const [clientName, setClientName] = useState('');
  const [clientNote, setClientNote] = useState('');

  const safeBookIdx = Math.min(Math.max(0, hoveredBookIndex), Math.max(0, books.length - 1));
  const activeBook = books[safeBookIdx] ?? books[0];

  const safeGarmentIdx = Math.min(Math.max(0, activeGarmentIndex), Math.max(0, garments.length - 1));
  const activeGarment = garments[safeGarmentIdx] ?? garments[0];
  const activeGarmentColor =
    GARMENT_COLORS[activeGarmentColorIndex] ?? GARMENT_COLORS[0];

  const activeSystem =
    SYSTEM_STYLES.find((s) => s.id === activeSystemId) ?? SYSTEM_STYLES[0];
  const selectedOrder =
    QUICK_ORDER_STYLES.find((o) => o.id === orderStyleId) ?? QUICK_ORDER_STYLES[0];

  const buildOrderMessage = () => {
    return [
      `Olá ${BRAND_INFO.brandName}! Vi sua demonstração 3D interativa com Google Drive e quero saber mais:`,
      `• Estilo escolhido: ${selectedOrder.label}`,
      `• Prazo estimado: ${selectedOrder.eta}`,
      clientName.trim() ? `• Nome/Empresa: ${clientName.trim()}` : null,
      clientNote.trim() ? `• Ideia/Detalhes: ${clientNote.trim()}` : null,
    ]
      .filter(Boolean)
      .join('\n');
  };

  return (
    <div className="relative z-10 pointer-events-none">
      {/* ==================== CAPÍTULO 0: CLOSE-UP NO ROSTO 3D -> AFASTAMENTO ==================== */}
      <section
        id="hero"
        data-chapter-id="hero"
        className="min-h-[125vh] flex items-center px-4 sm:px-8 pt-28 pb-20"
      >
        <div className="max-w-7xl mx-auto w-full">
          <div className="max-w-lg pointer-events-auto glass-panel rounded-3xl p-6 sm:p-8 space-y-5 border border-cyan-400/25">
            <div className="flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <img
                  src="/avatar/hero-3d.jpg"
                  alt={BRAND_INFO.creatorName}
                  className="w-11 h-11 rounded-2xl object-cover object-top border border-cyan-400/50 shadow-lg shadow-cyan-500/20"
                />
                <div>
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-mono-num uppercase tracking-widest text-cyan-300">
                    <Sparkles className="w-3.5 h-3.5" />
                    {BRAND_INFO.brandName} · Estúdio 3D
                  </div>
                  <div className="text-xs text-slate-400">
                    Sites 3D Realistas · Sistemas · IPTV 4K
                  </div>
                </div>
              </div>

              <button
                type="button"
                onClick={onRefreshDrive}
                title="Sincronizar pastas livros, musicas e roupas do Google Drive"
                className="inline-flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl bg-white/6 hover:bg-white/12 border border-white/10 text-[10px] font-mono-num text-cyan-200 cursor-pointer"
              >
                <RefreshCw className={`w-3 h-3 ${isSyncingDrive ? 'animate-spin' : ''}`} />
                Drive
              </button>
            </div>

            <h1 className="font-display text-3xl sm:text-5xl font-bold text-white leading-[1.08] tracking-tight">
              Sites em{' '}
              <span className="bg-gradient-to-r from-cyan-300 via-sky-400 to-violet-400 bg-clip-text text-transparent">
                3D Interativo
              </span>
              , Sistemas e{' '}
              <span className="text-emerald-300">IPTV 4K</span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300/90 leading-relaxed">
              Role a página: a câmera afasta do meu rosto em 3D e meu personagem{' '}
              <strong className="text-white">caminha pela galeria</strong> apresentando
              estante de livros PDF em 3D, discos musicais que tocam ao vivo, roupas reais em
              3D, sistemas e meu IPTV 4K — tudo integrado ao seu Google Drive.
            </p>

            <div className="flex flex-wrap gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => onJumpToChapter('biblioteca')}
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl font-bold text-xs sm:text-sm bg-gradient-to-r from-cyan-400 to-sky-500 hover:from-cyan-300 hover:to-sky-400 text-slate-950 shadow-lg shadow-cyan-500/25 transition-all cursor-pointer"
              >
                <ArrowDown className="w-4 h-4" />
                Começar Caminhada 3D
              </button>

              <button
                type="button"
                onClick={() => onJumpToChapter('iptv')}
                className="inline-flex items-center gap-2 px-4 py-3 rounded-2xl font-bold text-xs sm:text-sm bg-emerald-500/15 hover:bg-emerald-500/25 text-emerald-200 border border-emerald-400/40 transition-all cursor-pointer"
              >
                <Tv className="w-4 h-4 text-emerald-400" />
                Planos IPTV 4K
              </button>
            </div>

            <div className="pt-2 border-t border-white/10 flex flex-wrap items-center justify-between gap-2 text-[11px] font-mono-num text-slate-400">
              <span className="inline-flex items-center gap-1.5 text-cyan-300">
                <Cloud className="w-3.5 h-3.5" />
                Drive: {driveCounts.books} PDFs · {driveCounts.albums} Álbuns · {driveCounts.garments} Roupas
              </span>
              <a
                href={BRAND_INFO.driveRootUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-slate-300 hover:text-white"
              >
                Abrir Pasta <ExternalLink className="w-3 h-3" />
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== CAPÍTULO 1: BIBLIOTECA & LIVROS PDF 3D ==================== */}
      <section
        id="biblioteca"
        data-chapter-id="biblioteca"
        className="min-h-[120vh] flex items-center px-4 sm:px-8 py-20"
      >
        <div className="max-w-7xl mx-auto w-full flex justify-start">
          <div className="max-w-md w-full pointer-events-auto glass-panel rounded-3xl p-6 sm:p-7 space-y-4 border border-amber-400/30">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-widest text-amber-300">
                <BookOpen className="w-4 h-4" />
                <span>Biblioteca 3D · PDFs Reais</span>
              </div>
              <a
                href={BRAND_INFO.driveFolders.livros}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[10px] font-mono-num text-amber-200/80 hover:text-amber-200"
              >
                Pasta livros <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <h2 className="font-display text-2xl sm:text-4xl font-bold text-white leading-tight">
              Estante expansível &{' '}
              <span className="text-amber-300">prévia 3D no mouse</span>
            </h2>

            <p className="text-xs sm:text-sm text-slate-300/90 leading-relaxed">
              Passe o mouse sobre qualquer livro na estante 3D ao lado (ou na lista abaixo) para
              destacá-lo em 3D à frente e clique para <strong>abrir e folhear o PDF real</strong>.
              A estante cresce automaticamente conforme você adiciona livros no Drive.
            </p>

            {/* Book Selector synced with 3D Hover Preview */}
            <div className="space-y-1.5 max-h-44 overflow-y-auto pr-1">
              {books.map((bk, idx) => {
                const active = idx === safeBookIdx;
                return (
                  <div
                    key={bk.id}
                    onMouseEnter={() => onHoverBook(idx)}
                    onClick={() => onOpenBook(bk)}
                    className={`px-3.5 py-2.5 rounded-xl border transition-all cursor-pointer flex items-center justify-between gap-3 ${
                      active
                        ? 'bg-amber-500/15 border-amber-400/55 text-white'
                        : 'bg-black/35 border-white/8 text-slate-300 hover:bg-white/6'
                    }`}
                  >
                    <div className="min-w-0">
                      <div className="text-xs font-bold truncate">{bk.title}</div>
                      <div className="text-[10px] text-slate-400 truncate">
                        {bk.source === 'drive' ? 'PDF Real · Google Drive' : bk.author || 'Amostra 3D'}
                      </div>
                    </div>
                    <span
                      className="text-[10px] font-mono-num px-2 py-0.5 rounded-md shrink-0"
                      style={{
                        color: bk.accentColor,
                        backgroundColor: `${bk.accentColor}1c`,
                      }}
                    >
                      Abrir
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
                  className="flex-1 inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs font-bold bg-amber-400 hover:bg-amber-300 text-slate-950 transition-all cursor-pointer"
                >
                  <BookOpen className="w-3.5 h-3.5" />
                  Abrir & Folhear Agora
                </button>
              )}
              <button
                type="button"
                onClick={onFlipBookPage}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-xl text-xs font-semibold bg-white/8 hover:bg-white/15 text-white border border-white/12 transition-all cursor-pointer"
              >
                <RefreshCw className="w-3.5 h-3.5 text-amber-300" />
                Folhear 3D
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== CAPÍTULO 2: MÚSICA, DISCOS 3D & PLAYER REAL ==================== */}
      <section
        id="musica"
        data-chapter-id="musica"
        className="min-h-[120vh] flex items-center px-4 sm:px-8 py-20"
      >
        <div className="max-w-7xl mx-auto w-full flex justify-end">
          <div className="max-w-md w-full pointer-events-auto glass-panel rounded-3xl p-6 sm:p-7 space-y-4 border border-pink-400/30">
            <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-widest text-pink-400">
              <Disc3 className="w-4 h-4 animate-spin" style={{ animationDuration: '4s' }} />
              <span>Estúdio Musical 3D · Álbuns & Player</span>
            </div>

            <h2 className="font-display text-2xl sm:text-4xl font-bold text-white leading-tight">
              Álbuns em disco 3D{' '}
              <span className="text-pink-300">que tocam ao vivo</span>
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

      {/* ==================== CAPÍTULO 3: LOJA DE ROUPAS 3D (FOTOS REAIS -> 3D) ==================== */}
      <section
        id="moda"
        data-chapter-id="moda"
        className="min-h-[120vh] flex items-center px-4 sm:px-8 py-20"
      >
        <div className="max-w-7xl mx-auto w-full flex justify-start">
          <div className="max-w-md w-full pointer-events-auto glass-panel rounded-3xl p-6 sm:p-7 space-y-4 border border-sky-400/30">
            <div className="flex items-center justify-between gap-2">
              <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-widest text-sky-400">
                <Shirt className="w-4 h-4" />
                <span>Showroom Moda 3D</span>
              </div>
              <a
                href={BRAND_INFO.driveFolders.roupas}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-[10px] font-mono-num text-sky-300 hover:text-sky-200"
              >
                Pasta roupas <ExternalLink className="w-3 h-3" />
              </a>
            </div>

            <h2 className="font-display text-2xl sm:text-4xl font-bold text-white leading-tight">
              Fotos reais de roupas{' '}
              <span className="text-sky-300">projetadas em 3D</span>
            </h2>

            <p className="text-xs sm:text-sm text-slate-300/90 leading-relaxed">
              {driveCounts.garments > 0
                ? `${driveCounts.garments} foto(s) real(is) carregada(s) do seu Google Drive com mapa de relevo 3D e rotação 360° sob iluminação de estúdio.`
                : 'Envie fotos reais na pasta "roupas" do Drive: o sistema gera relevo 3D automático da peça girando em 360° e exibe toda a coleção na arara ao fundo.'}
            </p>

            {/* Garment Collection Switcher (works for both Drive real photos & Demo pieces) */}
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
                        ? 'bg-sky-500/25 border-sky-400/60 text-white'
                        : 'bg-black/35 border-white/10 text-slate-300 hover:bg-white/6'
                    }`}
                  >
                    {g.imageUrl ? (
                      <img
                        src={g.imageUrl}
                        alt={g.name}
                        className="w-8 h-8 rounded-lg object-cover shrink-0 border border-white/15"
                      />
                    ) : (
                      <Shirt className="w-4 h-4 text-sky-300 shrink-0" />
                    )}
                    <span className="text-[11px] font-bold truncate">{g.name}</span>
                  </button>
                );
              })}
            </div>

            {/* Spotlight / Fabric Color Swatches */}
            <div>
              <div className="flex items-center justify-between text-[11px] font-mono-num text-slate-400 mb-2">
                <span>{activeGarment.source === 'drive' ? 'LUZ DE DESTAQUE:' : 'COR DO TECIDO 3D:'}</span>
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
                      className={`w-9 h-9 rounded-full border-2 transition-all cursor-pointer flex items-center justify-center ${
                        active ? 'scale-110 border-white shadow-lg' : 'border-white/20 opacity-80 hover:opacity-100'
                      }`}
                      style={{ backgroundColor: col.hex }}
                    >
                      <span
                        className="w-2.5 h-2.5 rounded-full"
                        style={{ backgroundColor: col.trimHex }}
                      />
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="rounded-2xl bg-black/45 border border-white/10 p-3.5 flex items-center justify-between gap-3">
              <div className="min-w-0">
                <div className="text-xs font-bold text-white truncate">{activeGarment.name}</div>
                <div className="text-[11px] text-slate-400 mt-0.5">{activeGarment.tag}</div>
              </div>
              <div className="font-mono-num font-bold text-sm text-sky-300 shrink-0">
                {activeGarment.price}
              </div>
            </div>

            <a
              href={buildWhatsAppUrl(
                `Olá J.A Software! Gostei do Showroom de Roupas 3D (peça "${activeGarment.name}"). Quero montar uma loja 3D assim!`
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-xs sm:text-sm font-bold bg-sky-400 hover:bg-sky-300 text-slate-950 transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              Quero Uma Loja 3D Assim
            </a>
          </div>
        </div>
      </section>

      {/* ==================== CAPÍTULO 4: SISTEMAS SOB MEDIDA ==================== */}
      <section
        id="sistemas"
        data-chapter-id="sistemas"
        className="min-h-[120vh] flex items-center px-4 sm:px-8 py-20"
      >
        <div className="max-w-7xl mx-auto w-full flex justify-end">
          <div className="max-w-lg w-full pointer-events-auto glass-panel rounded-3xl p-6 sm:p-7 space-y-5 border border-violet-400/30">
            <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-widest text-violet-400">
              <Cpu className="w-4 h-4" />
              <span>Estilo 04 · Sistemas Web & Dashboards</span>
            </div>

            <h2 className="font-display text-2xl sm:text-4xl font-bold text-white leading-tight">
              Sistemas que automatizam{' '}
              <span className="text-violet-300">vendas, PIX e gestão</span>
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
                        ? 'bg-violet-500/25 border-violet-400/60 text-violet-100'
                        : 'bg-black/35 border-white/10 text-slate-400 hover:text-white'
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
              <p className="text-xs sm:text-sm text-slate-300/90 mt-1 leading-relaxed">
                {activeSystem.desc}
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2.5">
              {activeSystem.kpis.map((kpi) => (
                <div
                  key={kpi.label}
                  className="rounded-xl bg-black/45 border border-white/10 p-3 text-center"
                >
                  <div className="text-[10px] uppercase text-slate-400">{kpi.label}</div>
                  <div
                    className="font-mono-num font-bold text-sm sm:text-base mt-1"
                    style={{ color: kpi.accent }}
                  >
                    {kpi.value}
                  </div>
                </div>
              ))}
            </div>

            <ul className="space-y-1.5">
              {activeSystem.highlights.map((h) => (
                <li key={h} className="flex items-center gap-2 text-xs text-slate-200">
                  <Check className="w-3.5 h-3.5 text-violet-400 shrink-0" />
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
              className="w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-xs sm:text-sm font-bold bg-violet-500 hover:bg-violet-400 text-white transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              Orçar Sistema Sob Medida
            </a>
          </div>
        </div>
      </section>

      {/* ==================== CAPÍTULO 5: VENDA DO MEU IPTV 4K ==================== */}
      <section
        id="iptv"
        data-chapter-id="iptv"
        className="min-h-[130vh] flex flex-col justify-center px-4 sm:px-8 py-24"
      >
        <div className="max-w-7xl mx-auto w-full space-y-8">
          <div className="max-w-xl pointer-events-auto glass-panel-glow rounded-3xl p-6 sm:p-8 space-y-5 border border-emerald-400/35">
            <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-3.5 py-1 text-xs font-semibold text-emerald-300">
              <Tv className="w-3.5 h-3.5" />
              <span>Meu IPTV 4K · Servidor Anti-Travamento</span>
            </div>

            <h2 className="font-display text-3xl sm:text-4xl font-bold text-white leading-tight">
              Assine meu{' '}
              <span className="bg-gradient-to-r from-emerald-300 to-cyan-300 bg-clip-text text-transparent">
                IPTV 4K Ultra-Estável
              </span>
            </h2>

            <p className="text-sm text-slate-300/90 leading-relaxed">
              +100.000 conteúdos entre canais ao vivo em 4K/FHD, filmes lançamentos, séries e
              todos os esportes. Liberação em 5 minutos com suporte humano direto no WhatsApp.
            </p>

            <div className="flex flex-wrap gap-1.5">
              {IPTV_DEVICES.map((dev) => (
                <span
                  key={dev}
                  className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-black/45 border border-white/10 text-[11px] text-slate-200"
                >
                  <Wifi className="w-3 h-3 text-emerald-400" />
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
                className="inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/25 transition-all"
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
                      ? 'bg-emerald-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
                  }`}
                >
                  1 Tela
                </button>
                <button
                  type="button"
                  onClick={() => setIptvScreens(2)}
                  className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
                    iptvScreens === 2
                      ? 'bg-emerald-500 text-slate-950'
                      : 'text-slate-300 hover:text-white'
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
                    plan.popular
                      ? 'glass-panel-glow border-emerald-400/55'
                      : 'glass-panel border-white/10 hover:border-emerald-400/35'
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 mb-2">
                      <h3 className="font-display text-lg font-bold text-white">{plan.name}</h3>
                      <span className="text-[11px] font-mono-num text-slate-400">
                        {plan.cycleLabel}
                      </span>
                    </div>

                    {plan.savingsBadge && (
                      <div className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-400/35 mb-3">
                        <ShieldCheck className="w-3 h-3" />
                        {plan.savingsBadge}
                      </div>
                    )}

                    <div className="flex items-baseline gap-1 pb-3 mb-3 border-b border-white/10">
                      <span className="text-xs text-slate-400">R$</span>
                      <span className="font-mono-num text-3xl font-bold text-white">{price}</span>
                      <span className="text-xs text-slate-400">,00</span>
                      <span className="ml-auto text-[10px] font-mono-num text-emerald-300">
                        {plan.months > 1 ? `R$ ${perMonth}/mês` : `${iptvScreens} tela(s)`}
                      </span>
                    </div>

                    <ul className="space-y-1.5">
                      {plan.perks.map((p) => (
                        <li key={p} className="flex items-start gap-2 text-xs text-slate-200/90">
                          <Check className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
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
                        ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950'
                        : 'bg-white/10 hover:bg-emerald-500 hover:text-slate-950 text-white border border-white/10'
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
        className="min-h-[105vh] flex items-center px-4 sm:px-8 py-24"
      >
        <div className="max-w-7xl mx-auto w-full flex justify-start">
          <div className="max-w-xl w-full pointer-events-auto glass-panel-glow rounded-3xl p-6 sm:p-8 space-y-5 border border-cyan-400/35">
            <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-widest text-cyan-300">
              <Sparkles className="w-4 h-4" />
              <span>Final da Passarela 3D · Fale Comigo</span>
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
                        ? 'bg-cyan-500/20 border-cyan-400/60 text-white font-bold'
                        : 'bg-black/40 border-white/10 text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <div>{opt.label}</div>
                    <div className="text-[10px] font-mono-num text-cyan-300/80 mt-0.5">
                      {opt.eta}
                    </div>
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
                className="w-full rounded-xl bg-black/55 border border-white/12 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/60"
              />
              <input
                type="text"
                value={clientNote}
                onChange={(e) => setClientNote(e.target.value)}
                placeholder="Sua ideia ou aparelho IPTV"
                className="w-full rounded-xl bg-black/55 border border-white/12 px-3.5 py-2.5 text-xs sm:text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/60"
              />
            </div>

            <div className="flex flex-wrap gap-3 pt-1">
              <a
                href={buildWhatsAppUrl(buildOrderMessage())}
                target="_blank"
                rel="noopener noreferrer"
                className="flex-1 inline-flex items-center justify-center gap-2 py-3.5 px-5 rounded-2xl text-xs sm:text-sm font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-slate-950 shadow-xl shadow-emerald-500/20 transition-all"
              >
                <Send className="w-4 h-4" />
                Enviar no WhatsApp · {BRAND_INFO.whatsappDisplay}
              </a>
              <a
                href={BRAND_INFO.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center justify-center gap-2 py-3.5 px-4 rounded-2xl text-xs font-semibold bg-white/8 hover:bg-white/15 text-white border border-white/12 transition-all"
              >
                <Github className="w-4 h-4 text-cyan-300" />
                GitHub
              </a>
            </div>

            <div className="pt-3 border-t border-white/10 flex items-center justify-between text-[11px] text-slate-400">
              <span>© {new Date().getFullYear()} {BRAND_INFO.brandName}</span>
              <span className="font-mono-num">Sites 3D · Sistemas · IPTV 4K</span>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
