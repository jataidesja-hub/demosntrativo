export type ChapterId =
  | 'hero'
  | 'biblioteca'
  | 'musica'
  | 'moda'
  | 'sistemas'
  | 'iptv'
  | 'contato';

export interface ChapterMeta {
  id: ChapterId;
  index: number;
  label: string;
  shortLabel: string;
  accent: string;
  zStop: number;
}

export const CHAPTERS: ChapterMeta[] = [
  { id: 'hero', index: 0, label: 'Início', shortLabel: '01 · Rosto 3D', accent: '#22d3ee', zStop: 0 },
  { id: 'biblioteca', index: 1, label: 'Biblioteca 3D', shortLabel: '02 · Livros', accent: '#f59e0b', zStop: -11 },
  { id: 'musica', index: 2, label: 'Álbuns & Vinil', shortLabel: '03 · Música', accent: '#ec4899', zStop: -22 },
  { id: 'moda', index: 3, label: 'Loja 3D Moda', shortLabel: '04 · Roupas', accent: '#38bdf8', zStop: -33 },
  { id: 'sistemas', index: 4, label: 'Sistemas', shortLabel: '05 · Sistemas', accent: '#8b5cf6', zStop: -44 },
  { id: 'iptv', index: 5, label: 'Meu IPTV 4K', shortLabel: '06 · IPTV 4K', accent: '#10b981', zStop: -55 },
  { id: 'contato', index: 6, label: 'Orçamento', shortLabel: '07 · Contato', accent: '#22d3ee', zStop: -64 },
];

export const BRAND_INFO = {
  brandName: 'J.A Software',
  creatorName: 'J. Ataides',
  whatsappNumber: '5574981165246',
  whatsappDisplay: '(74) 98116-5246',
  githubUrl: 'https://github.com/jataidesja-hub',
  repoUrl: 'https://github.com/jataidesja-hub/demosntrativo',
};

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${BRAND_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/* ==================== ESTILO 01: BIBLIOTECA & LIVROS 3D ==================== */
export interface BookEdition {
  id: string;
  title: string;
  subtitle: string;
  coverColor: string;
  accentColor: string;
  pagesText: string;
}

export const BOOK_EDITIONS: BookEdition[] = [
  {
    id: 'arquitetura-3d',
    title: 'Catálogos Interativos 3D',
    subtitle: 'Folheamento real em WebGL',
    coverColor: '#1e3a5f',
    accentColor: '#38bdf8',
    pagesText: 'Ideal para revistas digitais, portfólios criativos, cardápios interativos e catálogos de produtos.',
  },
  {
    id: 'editorial-luxo',
    title: 'Bibliotecas & E-Books',
    subtitle: 'Estante navegável em 3D',
    coverColor: '#4c1d95',
    accentColor: '#c084fc',
    pagesText: 'Perfeito para infoprodutores, escolas, editoras e autores que querem uma vitrine memorável.',
  },
  {
    id: 'storytelling',
    title: 'História da Sua Marca',
    subtitle: 'Experiência Roll-Scroll',
    coverColor: '#78350f',
    accentColor: '#fbbf24',
    pagesText: 'Transforme a apresentação da sua empresa em um livro vivo que abre e pagina conforme o cliente rola.',
  },
];

/* ==================== ESTILO 02: MÚSICA, VINIL & ÁLBUNS 3D ==================== */
export interface MusicAlbum {
  id: string;
  title: string;
  artist: string;
  genre: string;
  duration: string;
  color: string;
  secondaryColor: string;
  bpm: number;
}

export const MUSIC_ALBUMS: MusicAlbum[] = [
  {
    id: 'neon-midnight',
    title: 'NEON MIDNIGHT',
    artist: 'Studio Synth · Vol. 01',
    genre: 'Electronic / Darkwave',
    duration: '03:48',
    color: '#ec4899',
    secondaryColor: '#8b5cf6',
    bpm: 124,
  },
  {
    id: 'obsidian-trap',
    title: 'OBSIDIAN FLOW',
    artist: 'J.A Beats · Deluxe',
    genre: 'Trap / Bass 808',
    duration: '02:56',
    color: '#22d3ee',
    secondaryColor: '#0284c7',
    bpm: 140,
  },
  {
    id: 'solar-groove',
    title: 'GOLD VINYL',
    artist: 'Acoustic Sessions',
    genre: 'Lo-Fi / Soul Groove',
    duration: '04:12',
    color: '#f59e0b',
    secondaryColor: '#ea580c',
    bpm: 96,
  },
  {
    id: 'cyber-pulse',
    title: 'EMERALD PULSE',
    artist: 'Club Live 4K',
    genre: 'House / Deep Tech',
    duration: '05:04',
    color: '#10b981',
    secondaryColor: '#06b6d4',
    bpm: 128,
  },
];

/* ==================== ESTILO 03: LOJA DE ROUPAS / MODA 3D ==================== */
export type GarmentType = 'jacket' | 'hoodie' | 'tshirt';

export interface GarmentStyle {
  id: GarmentType;
  name: string;
  tag: string;
  price: string;
  desc: string;
}

export const GARMENT_STYLES: GarmentStyle[] = [
  {
    id: 'jacket',
    name: 'Jaqueta Tech Obsidian',
    tag: 'Coleção Street 3D',
    price: 'R$ 349,90',
    desc: 'Modelagem estruturada com visualização 360° em tempo real direto no navegador.',
  },
  {
    id: 'hoodie',
    name: 'Moletom Oversized Cyber',
    tag: 'Drop Exclusivo',
    price: 'R$ 269,90',
    desc: 'Capuz volumoso, textura fosca e troca instantânea de cores para o cliente testar.',
  },
  {
    id: 'tshirt',
    name: 'Camiseta Heavy Essential',
    tag: 'Linha Premium',
    price: 'R$ 139,90',
    desc: 'Visualização limpa para vitrines de marcas de roupa, dropshipping e e-commerces.',
  },
];

export interface GarmentColorOption {
  id: string;
  name: string;
  hex: string;
  trimHex: string;
}

export const GARMENT_COLORS: GarmentColorOption[] = [
  { id: 'obsidian', name: 'Obsidian', hex: '#181e2c', trimHex: '#22d3ee' },
  { id: 'crimson', name: 'Rubi', hex: '#7f1d1d', trimHex: '#fb7185' },
  { id: 'emerald', name: 'Esmeralda', hex: '#064e3b', trimHex: '#34d399' },
  { id: 'cobalt', name: 'Cobalto', hex: '#1e3a8a', trimHex: '#60a5fa' },
  { id: 'sand', name: 'Areia Gold', hex: '#786248', trimHex: '#fbbf24' },
];

/* ==================== ESTILO 04: SISTEMAS SOB MEDIDA ==================== */
export type SystemStyleId = 'crm-pix' | 'delivery-loja' | 'gestao-empresa';

export interface SystemStyleDemo {
  id: SystemStyleId;
  title: string;
  badge: string;
  desc: string;
  kpis: Array<{ label: string; value: string; accent: string }>;
  bars: number[];
  highlights: string[];
}

export const SYSTEM_STYLES: SystemStyleDemo[] = [
  {
    id: 'crm-pix',
    title: 'CRM & Cobrança Automática PIX',
    badge: 'WhatsApp + Recorrência',
    desc: 'Painel inteligente que avisa vencimentos, calcula lucro líquido e dispara cobrança PIX no WhatsApp em 1 clique.',
    kpis: [
      { label: 'Recorrência/Mês', value: 'R$ 14.850', accent: '#10b981' },
      { label: 'Taxa Retenção', value: '95,4%', accent: '#22d3ee' },
      { label: 'Tempo Cobrança', value: '3 seg', accent: '#a855f7' },
    ],
    bars: [0.42, 0.56, 0.64, 0.72, 0.84, 0.96],
    highlights: ['Alertas automáticos de vencimento', 'Link PIX direto no WhatsApp', 'Dashboard de lucro líquido real'],
  },
  {
    id: 'delivery-loja',
    title: 'Lojas PWA, Catálogos & Pedidos',
    badge: 'App Instalável no Celular',
    desc: 'Vitrines digitais instaláveis sem precisar de loja de aplicativos, com carrinho, estoque e painel administrativo.',
    kpis: [
      { label: 'Pedidos Hoje', value: '128', accent: '#38bdf8' },
      { label: 'Conversão Mobile', value: '+41%', accent: '#10b981' },
      { label: 'Carregamento', value: '0.6s', accent: '#f59e0b' },
    ],
    bars: [0.5, 0.62, 0.58, 0.78, 0.89, 0.94],
    highlights: ['Instalável no Android e iPhone', 'Painel do lojista em tempo real', 'Checkout rápido via WhatsApp'],
  },
  {
    id: 'gestao-empresa',
    title: 'ERP, Agendamentos & Mapas',
    badge: 'Operação Corporativa',
    desc: 'Sistemas completos com login por perfil, geolocalização em mapa, controle de frotas, fluxo de caixa e relatórios PDF.',
    kpis: [
      { label: 'Equipes Online', value: '24/7', accent: '#8b5cf6' },
      { label: 'Horas Salvas', value: '62h/mês', accent: '#22d3ee' },
      { label: 'Banco Cloud', value: 'Tempo Real', accent: '#10b981' },
    ],
    bars: [0.38, 0.52, 0.68, 0.75, 0.82, 0.91],
    highlights: ['Mapas interativos e rotas', 'Emissão rápida de notas e PDFs', 'Zero planilhas soltas'],
  },
];

/* ==================== ESTILO 05: VENDA DO MEU IPTV 4K ==================== */
export interface IptvPlan {
  id: string;
  name: string;
  cycleLabel: string;
  months: number;
  price1Screen: number;
  price2Screens: number;
  popular?: boolean;
  savingsBadge?: string;
  perks: string[];
}

export const IPTV_PLANS: IptvPlan[] = [
  {
    id: 'mensal',
    name: 'Mensal',
    cycleLabel: '30 dias',
    months: 1,
    price1Screen: 30,
    price2Screens: 50,
    perks: [
      'Canais Abertos e Fechados 4K / FHD / HD',
      'Filmes e Séries VOD atualizados semanalmente',
      'Esportes ao vivo: Premiere, ESPN, Combate e UFC',
      'Suporte rápido direto no WhatsApp',
    ],
  },
  {
    id: 'trimestral',
    name: 'Trimestral',
    cycleLabel: '3 meses',
    months: 3,
    price1Screen: 80,
    price2Screens: 135,
    popular: true,
    savingsBadge: 'Mais Vendido · 11% OFF',
    perks: [
      'Servidor anti-travamento de alta velocidade',
      'Prioridade em pedidos de novos filmes e séries',
      'Guia EPG completo + Canais Infantis e 24h',
      'Instalação guiada na Smart TV, TV Box ou Celular',
    ],
  },
  {
    id: 'semestral',
    name: 'Semestral',
    cycleLabel: '6 meses',
    months: 6,
    price1Screen: 150,
    price2Screens: 255,
    savingsBadge: 'Economize 17%',
    perks: [
      '6 meses de estabilidade com preço travado',
      'Catálogo completo: Cinema, Novelas, Animes e 4K',
      'Troca de aplicativo gratuita se mudar de TV',
      'Atendimento direto sem robô',
    ],
  },
  {
    id: 'anual',
    name: 'Anual VIP',
    cycleLabel: '12 meses',
    months: 12,
    price1Screen: 270,
    price2Screens: 460,
    savingsBadge: 'Melhor Custo · 25% OFF',
    perks: [
      'Menos de R$ 22,50/mês durante o ano todo',
      'Acesso prioritário aos servidores Ultra-4K HDR',
      'Pedidos ilimitados de lançamentos no catálogo',
      'Garantia total de suporte o ano inteiro',
    ],
  },
];

export const IPTV_DEVICES = [
  'Smart TV Samsung & LG',
  'Android TV & Fire Stick',
  'TV Box & Roku',
  'Celular Android & iPhone',
  'Notebook & PC',
];

export const QUICK_ORDER_STYLES = [
  { id: 'site-3d-avatar', label: 'Site 3D com Personagem + Roll Scroll', eta: '10 a 18 dias' },
  { id: 'site-biblioteca', label: 'Site Biblioteca / Catálogo 3D Paginando', eta: '7 a 14 dias' },
  { id: 'site-musica', label: 'Site Musical 3D com Vinil & Álbuns', eta: '7 a 14 dias' },
  { id: 'loja-moda-3d', label: 'Loja de Roupas / E-commerce 3D Interativo', eta: '10 a 18 dias' },
  { id: 'sistema-sob-medida', label: 'Sistema Web / Painel Admin / Cobrança PIX', eta: '10 a 25 dias' },
  { id: 'iptv-4k', label: 'Assinatura IPTV 4K + Teste Grátis 4h', eta: 'Ativação em 5 min' },
];
