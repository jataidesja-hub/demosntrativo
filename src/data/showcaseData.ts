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
  { id: 'hero', index: 0, label: 'Início', shortLabel: '01 · Rosto 3D', accent: '#d6b27c', zStop: 0 },
  { id: 'biblioteca', index: 1, label: 'Mangás 3D', shortLabel: '02 · Mangás', accent: '#d6b27c', zStop: -11 },
  { id: 'musica', index: 2, label: 'Discos & Álbuns', shortLabel: '03 · Música', accent: '#d6b27c', zStop: -22 },
  { id: 'moda', index: 3, label: 'Loja 3D Moda', shortLabel: '04 · Roupas', accent: '#d6b27c', zStop: -33 },
  { id: 'sistemas', index: 4, label: 'Sistemas', shortLabel: '05 · Sistemas', accent: '#d6b27c', zStop: -44 },
  { id: 'iptv', index: 5, label: 'Meu IPTV 4K', shortLabel: '06 · IPTV 4K', accent: '#d6b27c', zStop: -55 },
  { id: 'contato', index: 6, label: 'Orçamento', shortLabel: '07 · Contato', accent: '#d6b27c', zStop: -64 },
];

export const BRAND_INFO = {
  brandName: 'J.A Software',
  creatorName: 'J. Ataides',
  whatsappNumber: '5574981165246',
  whatsappDisplay: '(74) 98116-5246',
  githubUrl: 'https://github.com/jataidesja-hub',
  repoUrl: 'https://github.com/jataidesja-hub/demosntrativo',
  driveRootUrl:
    'https://drive.google.com/drive/folders/1sfG-75qIYONXJ44a_BfQeLbONGjSihKa?usp=sharing',
  driveFolders: {
    manga: 'https://drive.google.com/drive/folders/1xPlrWm6-mNTC89j4H-Ovvrvxd75GEfzJ',
    livros: 'https://drive.google.com/drive/folders/1_1gOuPUnsDzlwx9h-nZBbGQEKRxmpbhv',
    musicas: 'https://drive.google.com/drive/folders/1eCn2rmXz9EsP0QVuIyLWuNdJw7GZqOkr',
    roupas: 'https://drive.google.com/drive/folders/18KU9eSAlinkGXEdv5ESoXbeJfP1wsbDV',
  },
};

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${BRAND_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

/* ==================== ESTILO 01: ESTANTE DE MANGÁS 3D (COLORIDO + ROLL-SCROLL + DIMENSÃO) ==================== */
export interface BookItem {
  id: string;
  title: string;
  seriesName?: string;
  author?: string;
  filename?: string;
  coverUrl?: string | null;
  pdfUrl?: string | null;
  imagePages?: string[];
  coverColor: string;
  accentColor: string;
  kind?: 'manga' | 'book';
  source: 'drive' | 'demo';
  demoPages?: Array<{ heading: string; body: string; note?: string }>;
}

export interface MangaSeriesGroup {
  id: string;
  name: string;
  coverUrl?: string | null;
  chapters: BookItem[];
}

export const DEFAULT_BOOKS: BookItem[] = [
  {
    id: 'demo-arquitetura',
    title: 'Design Web 3D & WebGL',
    author: 'J.A Software Edition',
    coverColor: '#1b365d',
    accentColor: '#38bdf8',
    source: 'demo',
    demoPages: [
      {
        heading: 'Capítulo 01 · Experiências Imersivas',
        body: 'Transforme qualquer PDF, catálogo ou e-book em uma biblioteca tridimensional interativa. Ao passar o mouse sobre a estante, o livro se destaca em 3D e abre para leitura realista.',
        note: 'Envie seus PDFs na pasta "livros" do Google Drive para substituir automaticamente.',
      },
      {
        heading: 'Capítulo 02 · Estante Expansível',
        body: 'A estante em madeira escura e latão cresce dinamicamente de acordo com a quantidade de PDFs cadastrados no seu Google Drive — sem precisar mexer em código.',
      },
      {
        heading: 'Capítulo 03 · Folheamento em 3D',
        body: 'Cada página é renderizada em alta definição diretamente do arquivo PDF real, permitindo zoom, navegação por setas e leitura em página dupla como um livro físico.',
      },
      {
        heading: 'Capítulo 04 · Ideal Para Seu Negócio',
        body: 'Perfeito para editoras, infoprodutores, catálogos de móveis, cardápios premium, apresentações comerciais e portfólios interativos.',
      },
    ],
  },
  {
    id: 'demo-catalogo',
    title: 'Catálogo Luxo 2026',
    author: 'Coleção Interativa',
    coverColor: '#4c1d3d',
    accentColor: '#f472b6',
    source: 'demo',
    demoPages: [
      {
        heading: 'Lookbook Digital em 3D',
        body: 'Apresente coleções inteiras com capas realistas em couro/linho, textura de papel e navegação suave no desktop ou celular.',
      },
      {
        heading: 'Integração Direta ao WhatsApp',
        body: 'Enquanto o cliente folheia seu catálogo, ele pode clicar para pedir orçamento ou finalizar a compra direto no seu WhatsApp.',
      },
    ],
  },
  {
    id: 'demo-sistemas',
    title: 'Guia de Sistemas & PIX',
    author: 'Engenharia Full-Stack',
    coverColor: '#0f3d3e',
    accentColor: '#34d399',
    source: 'demo',
    demoPages: [
      {
        heading: 'Automação Empresarial',
        body: 'Painéis sob medida com banco de dados em nuvem, controle de mensalidades, emissão de comprovantes e cobrança PIX em 1 clique.',
      },
      {
        heading: 'Escalabilidade na Vercel',
        body: 'Deploy instantâneo, carregamento abaixo de 1 segundo e arquitetura moderna preparada para crescer junto com sua operação.',
      },
    ],
  },
  {
    id: 'demo-cinema',
    title: 'Manual Streaming 4K',
    author: 'Guia IPTV Ultra',
    coverColor: '#5c2d0c',
    accentColor: '#fbbf24',
    source: 'demo',
    demoPages: [
      {
        heading: 'Qualidade 4K HDR Sem Travar',
        body: 'Compatível com Smart TVs Samsung, LG, Android TV, TV Box, Fire Stick, celulares e computadores com suporte humano imediato.',
      },
      {
        heading: 'Peça seu Teste Grátis',
        body: 'Experimente por 4 horas sem compromisso e conheça a grade completa de filmes, séries e esportes ao vivo.',
      },
    ],
  },
  {
    id: 'demo-arte',
    title: 'Estética Dark Obsidian',
    author: 'UI / UX Studio',
    coverColor: '#2e1065',
    accentColor: '#c084fc',
    source: 'demo',
    demoPages: [
      {
        heading: 'Iluminação Cinematográfica',
        body: 'Materiais fisicamente realistas (PBR), reflexos metálicos suaves e contrastes escuros projetados para transmitir alto valor percebido.',
      },
      {
        heading: 'Pronto Para Seus PDFs',
        body: 'Basta subir seus PDFs na pasta Google Drive "livros" e clicar em Sincronizar Drive para vê-los imediatamente na estante 3D.',
      },
    ],
  },
  {
    id: 'demo-negocios',
    title: 'Estratégia Digital Pro',
    author: 'J.A Consulting',
    coverColor: '#1f2937',
    accentColor: '#94a3b8',
    source: 'demo',
    demoPages: [
      {
        heading: 'Presença Digital Memorável',
        body: 'Um site 3D interativo retém a atenção do visitante por muito mais tempo e diferencia sua marca de qualquer concorrente comum.',
      },
      {
        heading: 'Comece Hoje Mesmo',
        body: 'Fale com a J.A Software no WhatsApp para desenhar uma experiência exclusiva para o seu negócio.',
      },
    ],
  },
];

/* ==================== ESTILO 02: MÚSICAS, DISCOS 3D & SPOTIFY/YT ==================== */
export interface TrackItem {
  id: string;
  title: string;
  artist: string;
  duration?: string;
  streamUrl?: string | null;
  demoFreqs?: number[];
}

export interface AlbumItem {
  id: string;
  title: string;
  artist: string;
  genre: string;
  coverUrl?: string | null;
  color: string;
  secondaryColor: string;
  bpm: number;
  source: 'drive' | 'demo';
  tracks: TrackItem[];
}

export const DEFAULT_ALBUMS: AlbumItem[] = [
  {
    id: 'demo-neon',
    title: 'NEON MIDNIGHT',
    artist: 'Studio Synth · Edição Vinil',
    genre: 'Synthwave / Darkwave',
    color: '#ec4899',
    secondaryColor: '#8b5cf6',
    bpm: 118,
    source: 'demo',
    tracks: [
      { id: 'd1-1', title: 'Midnight Drive (Preview Synth)', artist: 'Studio Synth', duration: '03:42', demoFreqs: [220, 261.63, 329.63, 392] },
      { id: 'd1-2', title: 'Obsidian Horizon', artist: 'Studio Synth', duration: '04:08', demoFreqs: [196, 246.94, 293.66, 392] },
      { id: 'd1-3', title: 'Cyber Reflections', artist: 'Studio Synth', duration: '03:19', demoFreqs: [246.94, 293.66, 369.99, 440] },
    ],
  },
  {
    id: 'demo-obsidian',
    title: 'OBSIDIAN FLOW',
    artist: 'J.A Beats · Deluxe CD',
    genre: 'Trap / Bass 808',
    color: '#22d3ee',
    secondaryColor: '#0284c7',
    bpm: 136,
    source: 'demo',
    tracks: [
      { id: 'd2-1', title: 'Dark Mode 808', artist: 'J.A Beats', duration: '02:54', demoFreqs: [146.83, 174.61, 220, 293.66] },
      { id: 'd2-2', title: 'Studio Pulse', artist: 'J.A Beats', duration: '03:12', demoFreqs: [164.81, 196, 246.94, 329.63] },
      { id: 'd2-3', title: 'Night Vision', artist: 'J.A Beats', duration: '02:47', demoFreqs: [130.81, 164.81, 196, 261.63] },
    ],
  },
  {
    id: 'demo-gold',
    title: 'GOLD VINYL',
    artist: 'Acoustic Sessions',
    genre: 'Lo-Fi / Soul Groove',
    color: '#f59e0b',
    secondaryColor: '#ea580c',
    bpm: 94,
    source: 'demo',
    tracks: [
      { id: 'd3-1', title: 'Warm Coffee Groove', artist: 'Acoustic Sessions', duration: '04:15', demoFreqs: [261.63, 329.63, 392, 493.88] },
      { id: 'd3-2', title: 'Velvet Evening', artist: 'Acoustic Sessions', duration: '03:50', demoFreqs: [220, 261.63, 329.63, 440] },
    ],
  },
  {
    id: 'demo-emerald',
    title: 'EMERALD PULSE',
    artist: 'Club Live 4K',
    genre: 'Deep House / Tech',
    color: '#10b981',
    secondaryColor: '#06b6d4',
    bpm: 126,
    source: 'demo',
    tracks: [
      { id: 'd4-1', title: 'Deep Emerald', artist: 'Club Live 4K', duration: '05:02', demoFreqs: [174.61, 220, 261.63, 349.23] },
      { id: 'd4-2', title: 'Afterhours 4K', artist: 'Club Live 4K', duration: '04:41', demoFreqs: [196, 246.94, 293.66, 392] },
    ],
  },
];

/* ==================== ESTILO 03: LOJA DE ROUPAS 3D (FOTOS REAIS -> 3D) ==================== */
export type GarmentType = 'jacket' | 'hoodie' | 'tshirt';

export interface GarmentItem {
  id: string;
  name: string;
  tag: string;
  price: string;
  garmentType: GarmentType;
  imageUrl?: string | null;
  source: 'drive' | 'demo';
  desc?: string;
}

export const DEFAULT_GARMENTS: GarmentItem[] = [
  {
    id: 'demo-jacket',
    name: 'Jaqueta Tech Obsidian',
    tag: 'Coleção Street 3D',
    price: 'R$ 349,90',
    garmentType: 'jacket',
    source: 'demo',
    desc: 'Couro fosco estruturado com relevo 3D e visualização 360° sob iluminação de estúdio.',
  },
  {
    id: 'demo-hoodie',
    name: 'Moletom Oversized Cyber',
    tag: 'Drop Exclusivo',
    price: 'R$ 269,90',
    garmentType: 'hoodie',
    source: 'demo',
    desc: 'Tecido encorpado com capuz 3D, caimento real e troca instantânea de cores.',
  },
  {
    id: 'demo-tshirt',
    name: 'Camiseta Heavy Essential',
    tag: 'Linha Premium',
    price: 'R$ 139,90',
    garmentType: 'tshirt',
    source: 'demo',
    desc: 'Envie fotos reais na pasta "roupas" do Drive para projetá-las em 3D com relevo automático.',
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
  { id: 'site-manga-3d', label: 'Leitor de Mangá 3D Colorido + Roll Scroll', eta: '7 a 14 dias' },
  { id: 'site-musica', label: 'Estúdio Musical 3D (Vinil/CD + Drive/Spotify)', eta: '7 a 14 dias' },
  { id: 'loja-moda-3d', label: 'Loja de Roupas 3D com Fotos Reais', eta: '10 a 18 dias' },
  { id: 'sistema-sob-medida', label: 'Sistema Web / Painel Admin / Cobrança PIX', eta: '10 a 25 dias' },
  { id: 'iptv-4k', label: 'Assinatura IPTV 4K + Teste Grátis 4h', eta: 'Ativação em 5 min' },
];
