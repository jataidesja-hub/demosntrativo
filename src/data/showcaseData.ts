export type ChapterId =
  | 'hero'
  | 'sites'
  | 'sistemas'
  | 'iptv'
  | 'simulador'
  | 'sobre'
  | 'contato';

export interface ChapterMeta {
  id: ChapterId;
  index: number;
  label: string;
  shortLabel: string;
  accent: string;
  tagline: string;
}

export const CHAPTERS: ChapterMeta[] = [
  {
    id: 'hero',
    index: 0,
    label: 'Início 3D',
    shortLabel: '01 · Início',
    accent: '#22d3ee',
    tagline: 'Estúdio Digital J.A Software',
  },
  {
    id: 'sites',
    index: 1,
    label: 'Sites & 3D',
    shortLabel: '02 · Sites',
    accent: '#38bdf8',
    tagline: 'Landing Pages, Vitrines & WebGL',
  },
  {
    id: 'sistemas',
    index: 2,
    label: 'Sistemas',
    shortLabel: '03 · Sistemas',
    accent: '#8b5cf6',
    tagline: 'Gestão, Frotas, Mapas & Automação',
  },
  {
    id: 'iptv',
    index: 3,
    label: 'Meu IPTV 4K',
    shortLabel: '04 · IPTV 4K',
    accent: '#10b981',
    tagline: 'Streaming 4K + Gestão & Pedidos',
  },
  {
    id: 'simulador',
    index: 4,
    label: 'Simulador',
    shortLabel: '05 · Orçamento',
    accent: '#f59e0b',
    tagline: 'Monte seu Projeto ou Plano',
  },
  {
    id: 'sobre',
    index: 5,
    label: 'Criador',
    shortLabel: '06 · J.A Dev',
    accent: '#a855f7',
    tagline: 'Processo & Engenharia',
  },
  {
    id: 'contato',
    index: 6,
    label: 'Contato',
    shortLabel: '07 · Contato',
    accent: '#22d3ee',
    tagline: 'WhatsApp Direto & GitHub',
  },
];

export const BRAND_INFO = {
  brandName: 'J.A Software',
  creatorName: 'J. Ataides',
  role: 'Desenvolvedor Full-Stack · 3D Web · Sistemas & IPTV',
  whatsappNumber: '5574981165246',
  whatsappDisplay: '(74) 98116-5246',
  githubUrl: 'https://github.com/jataidesja-hub',
  repoUrl: 'https://github.com/jataidesja-hub/demosntrativo',
  location: 'Brasil · Atendimento Nacional 100% Online',
};

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${BRAND_INFO.whatsappNumber}?text=${encodeURIComponent(message)}`;
}

export type ProjectCategory = '3d' | 'site' | 'sistema' | 'iptv';

export interface ShowcaseProject {
  id: string;
  name: string;
  category: ProjectCategory;
  categoryLabel: string;
  badge: string;
  summary: string;
  highlightMetric: string;
  accentColor: string;
  stack: string[];
  features: string[];
  demoMetrics: Array<{ label: string; value: string }>;
  whatsappTopic: string;
}

export const SITE_PROJECTS: ShowcaseProject[] = [
  {
    id: 'energyco-3d',
    name: 'ENERGYCO · Mobilização 3D',
    category: '3d',
    categoryLabel: 'Scrollytelling 3D',
    badge: 'WebGL + Lenis',
    summary:
      'Apresentação executiva interativa em 3D com rolagem cinematográfica (roll scroll), mapa do Brasil em 3D, torres de transmissão animadas e modo apresentação automática.',
    highlightMetric: '12 Capítulos 3D',
    accentColor: '#22d3ee',
    stack: ['React 19', 'Three.js / R3F', 'GSAP ScrollTrigger', 'Lenis', 'Tailwind'],
    features: [
      'Câmera 3D sincronizada quadro a quadro com o scroll',
      'Mapa geográfico interativo em 3D com pinos luminosos',
      'Modo Apresentação Automática com timer e URL compartilhável',
      'Visual noturno premium com alta performance em 60 FPS',
    ],
    demoMetrics: [
      { label: 'Motor 3D', value: 'WebGL 60fps' },
      { label: 'Cenas', value: '12 Keyframes' },
      { label: 'Responsivo', value: 'Desktop & Mobile' },
    ],
    whatsappTopic: 'um site interativo com experiência 3D Scrollytelling como o ENERGYCO',
  },
  {
    id: 'two-square-3d',
    name: 'TWO SQUARE · Cockpit 3D',
    category: '3d',
    categoryLabel: 'Dashboard 3D',
    badge: 'Mapa & Calendário 3D',
    summary:
      'Plataforma visual de alto impacto com cena 3D dedicada, mapa tridimensional de bases, calendário 3D de entregas e comparador de cotações em tempo real.',
    highlightMetric: 'Mapa + Agenda 3D',
    accentColor: '#38bdf8',
    stack: ['Vite', 'React Three Fiber', 'Drei', 'TypeScript', 'Tailwind v4'],
    features: [
      'Visualização espacial de frota por base em cena 3D',
      'Calendário tridimensional interativo de entregas e devoluções',
      'Comparador visual de cotações com leitura executiva imediata',
      'Modo introdução cinematográfica para reuniões de diretoria',
    ],
    demoMetrics: [
      { label: 'Módulos 3D', value: 'Mapa + Agenda' },
      { label: 'Interface', value: 'Dark Glass' },
      { label: 'Integração', value: 'Dados Ao Vivo' },
    ],
    whatsappTopic: 'um painel/site com apresentação 3D executiva no estilo TWO SQUARE',
  },
  {
    id: 'point-do-som',
    name: 'Point do Som · Vitrine PWA',
    category: 'site',
    categoryLabel: 'E-commerce & Vitrine',
    badge: 'App Instalável PWA',
    summary:
      'Loja e catálogo digital instalável no celular (PWA) com área pública de alta conversão para clientes e painel administrativo completo para o lojista.',
    highlightMetric: 'Vitrine + Painel Admin',
    accentColor: '#f59e0b',
    stack: ['React', 'TypeScript', 'Supabase', 'PWA Manifest', 'Three.js'],
    features: [
      'Instalável na tela inicial do celular como aplicativo nativo',
      'Manifestos separados para Cliente e Painel Administrativo',
      'Catálogo dinâmico com estoque, preços e pedido no WhatsApp',
      'Carregamento ultrarrápido com design pensado para vendas',
    ],
    demoMetrics: [
      { label: 'Formato', value: 'PWA Instalável' },
      { label: 'Backend', value: 'Supabase Cloud' },
      { label: 'Conversão', value: 'WhatsApp Direto' },
    ],
    whatsappTopic: 'uma loja/vitrine PWA com painel administrativo como o Point do Som',
  },
  {
    id: 'imoveis-app',
    name: 'ImóveisApp · Portal Corretores',
    category: 'site',
    categoryLabel: 'Portal Imobiliário',
    badge: 'Next.js + Cloudinary',
    summary:
      'Plataforma completa para imobiliárias e corretores publicarem imóveis com galerias otimizadas em nuvem, filtros inteligentes e captação direta via WhatsApp.',
    highlightMetric: 'Galeria Cloud + PWA',
    accentColor: '#10b981',
    stack: ['Next.js', 'Supabase SSR', 'Cloudinary', 'Tailwind CSS', 'PWA'],
    features: [
      'Upload otimizado de fotos em alta definição via Cloudinary',
      'Busca por bairro, tipo, valor e status com resposta instantânea',
      'Área do corretor com autenticação segura e gestão de anúncios',
      'SEO otimizado para aparecer bem no Google e redes sociais',
    ],
    demoMetrics: [
      { label: 'Arquitetura', value: 'Next.js SSR' },
      { label: 'Mídia', value: 'CDN Automática' },
      { label: 'Leads', value: '1-Clique Zap' },
    ],
    whatsappTopic: 'um portal imobiliário ou catálogo profissional como o ImóveisApp',
  },
  {
    id: 'guia-comercial',
    name: 'Guia Comercial · Mapa Vivo',
    category: 'site',
    categoryLabel: 'Portal Local',
    badge: 'Geolocalização',
    summary:
      'Portal de guia comercial e prestadores de serviços com mapa interativo da cidade, perfis completos, botões diretos de WhatsApp e Instagram.',
    highlightMetric: 'Mapa Interativo',
    accentColor: '#ec4899',
    stack: ['HTML5', 'Tailwind CSS', 'Leaflet Maps', 'JavaScript ES6'],
    features: [
      'Mapa interativo com pinos categorizados de lojas e serviços',
      'Cadastro ágil com WhatsApp, Instagram e horário de funcionamento',
      'Filtro instantâneo por categoria e proximidade',
      'Ideal para cidades, polos comerciais e redes de parceiros',
    ],
    demoMetrics: [
      { label: 'Busca', value: 'Tempo Real' },
      { label: 'Mapa', value: 'Pinos Dinâmicos' },
      { label: 'Contato', value: 'Zap + Insta' },
    ],
    whatsappTopic: 'um portal de guia comercial com mapa interativo',
  },
  {
    id: 'tropa-22-player',
    name: 'Tropa do 22 · Music Player Web',
    category: 'site',
    categoryLabel: 'Web App Streaming',
    badge: 'Google Drive API',
    summary:
      'Player web personalizado para reprodução de músicas integrado diretamente ao Google Drive, com playlists rápidas e visual moderno para fãs e artistas.',
    highlightMetric: 'Audio Cloud Player',
    accentColor: '#a855f7',
    stack: ['Web Audio', 'Google Drive', 'Responsive UI', 'PWA Ready'],
    features: [
      'Streaming direto de pastas organizadas no Google Drive',
      'Interface limpa estilo app de música para celular e desktop',
      'Zero custo de servidor pesado de mídia',
      'Personalização completa com identidade visual do artista',
    ],
    demoMetrics: [
      { label: 'Mídia', value: 'Drive Sync' },
      { label: 'Latência', value: 'Play Instantâneo' },
      { label: 'Tema', value: 'Dark Studio' },
    ],
    whatsappTopic: 'um web app personalizado ou player de mídia sob medida',
  },
];

export const SYSTEM_PROJECTS: ShowcaseProject[] = [
  {
    id: 'cymi-agendamento',
    name: 'CYMI · Agendamento & Operação',
    category: 'sistema',
    categoryLabel: 'Sistema Corporativo',
    badge: 'Next.js + Maps + Supabase',
    summary:
      'Sistema empresarial de agendamento, logística e acompanhamento em campo integrando Google Maps, Leaflet e banco de dados em tempo real.',
    highlightMetric: 'Multi-Base em Tempo Real',
    accentColor: '#8b5cf6',
    stack: ['Next.js', 'Supabase', 'Google Maps', 'Leaflet', 'TypeScript'],
    features: [
      'Controle de agendamentos e equipes com rastreabilidade completa',
      'Visualização em mapa com rotas, pontos de atendimento e status',
      'Permissões por perfil de usuário e histórico auditável',
      'Arquitetura escalável pronta para operações corporativas',
    ],
    demoMetrics: [
      { label: 'Banco', value: 'Postgres Realtime' },
      { label: 'Mapas', value: 'Google + Leaflet' },
      { label: 'Segurança', value: 'Perfis & Logs' },
    ],
    whatsappTopic: 'um sistema corporativo de agendamento e operação em nuvem',
  },
  {
    id: 'macedo-frotas',
    name: 'Macedo Transportes & LM Frotas',
    category: 'sistema',
    categoryLabel: 'Gestão de Frotas',
    badge: 'Operação + Diário Mobile',
    summary:
      'Ecossistema para gestão de frotas, manutenção, controle de veículos e Diário de Bordo mobile com acesso rápido a SOS e emergência em campo.',
    highlightMetric: 'Web + App de Campo',
    accentColor: '#22d3ee',
    stack: ['Web App', 'Mobile-First', 'Atalhos SOS', 'Relatórios'],
    features: [
      'Cadastro completo de veículos, motoristas, revisões e quilometragem',
      'Diário de Bordo rápido para uso no celular em rodovias',
      'Botões de emergência 1-toque (Central 0800, SAMU, Bombeiros)',
      'Visão executiva de custos e disponibilidade da frota',
    ],
    demoMetrics: [
      { label: 'Campo', value: '1-Toque Mobile' },
      { label: 'Frota', value: 'Status Ao Vivo' },
      { label: 'Alertas', value: 'Manutenção' },
    ],
    whatsappTopic: 'um sistema de gestão de frota ou diário de bordo mobile',
  },
  {
    id: 'iptv-control-pro',
    name: 'IPTV Control Pro · Gestão & PIX',
    category: 'iptv',
    categoryLabel: 'CRM & Cobrança',
    badge: 'Lucro + WhatsApp PIX',
    summary:
      'Dashboard administrativo completo para revendedores IPTV: controla vencimentos, receita em risco, lucro líquido descontando custo por servidor e cobra via WhatsApp com PIX.',
    highlightMetric: 'Cobrança 1-Clique PIX',
    accentColor: '#10b981',
    stack: ['Apps Script / Cloud', 'WhatsApp API', 'Cálculo Lucro', 'Calendário'],
    features: [
      'Fila inteligente de clientes que vencem hoje ou nos últimos 7 dias',
      'Envio instantâneo de cobrança personalizada com chave PIX no WhatsApp',
      'Cálculo automático de faturamento, ticket médio, retenção e lucro líquido',
      'Calendário financeiro visual de recebimentos do mês',
    ],
    demoMetrics: [
      { label: 'Cobrança', value: 'Zap + PIX Auto' },
      { label: 'Financeiro', value: 'Lucro Líquido' },
      { label: 'Retenção', value: 'Alertas 7 dias' },
    ],
    whatsappTopic: 'o sistema IPTV Control Pro para gerenciar clientes e cobranças PIX',
  },
  {
    id: 'controle-financeiro',
    name: 'Financeiro Pro & Emissão Notas',
    category: 'sistema',
    categoryLabel: 'Gestão Financeira',
    badge: 'Fluxo de Caixa + Notas',
    summary:
      'Sistemas sob medida para fluxo de caixa empresarial, controle de receitas/despesas e emissão rápida de notas e comprovantes (linha Falcão Leenne & Financeiro).',
    highlightMetric: 'Caixa + Comprovantes',
    accentColor: '#f59e0b',
    stack: ['Next.js', 'React', 'Lucide UI', 'Exportação PDF'],
    features: [
      'Controle de entradas, saídas, categorias e balanço mensal',
      'Emissão estruturada de notas, recibos e pedidos comerciais',
      'Indicadores claros para tomada de decisão sem planilhas confusas',
      'Personalizado 100% para a regra de negócio da sua empresa',
    ],
    demoMetrics: [
      { label: 'Relatórios', value: 'Mensal & Diário' },
      { label: 'Notas', value: 'Emissão Rápida' },
      { label: 'Acesso', value: 'PC & Celular' },
    ],
    whatsappTopic: 'um sistema de controle financeiro ou emissão de notas sob medida',
  },
  {
    id: 'mercado-precodahora',
    name: 'CestaMaster & Preço da Hora',
    category: 'sistema',
    categoryLabel: 'Varejo & APIs',
    badge: 'Pedidos + Comparador',
    summary:
      'Soluções para supermercados, listas inteligentes e integração com APIs de consulta de preços regionais em tempo real.',
    highlightMetric: 'Automação Comercial',
    accentColor: '#38bdf8',
    stack: ['APIs REST', 'Google Apps Script', 'PHP / Docker', 'Web UI'],
    features: [
      'Automação de pedidos de cestas e produtos com cálculo automático',
      'Integração com APIs externas e rotinas automatizadas em nuvem',
      'Comparação de preços rápida para economia e inteligência comercial',
      'Deploy moderno com containers ou serverless na Vercel',
    ],
    demoMetrics: [
      { label: 'Integrações', value: 'API & Automação' },
      { label: 'Deploy', value: 'Cloud / Vercel' },
      { label: 'Agilidade', value: 'Zero Planilha' },
    ],
    whatsappTopic: 'um sistema comercial, pedidos online ou integração com APIs',
  },
  {
    id: 'pedidos-iptv-portal',
    name: 'PEDIDOS IPTV · Portal Conteúdo',
    category: 'iptv',
    categoryLabel: 'Plataforma Digital',
    badge: 'Web App + Temas AMOLED',
    summary:
      'Aplicação web dedicada para clientes solicitarem novos filmes, séries e conteúdos no IPTV, com leitura confortável, modo noturno AMOLED e deploy na Vercel.',
    highlightMetric: 'Experiência do Assinante',
    accentColor: '#ec4899',
    stack: ['Vercel Serverless', 'JavaScript', 'Dark/AMOLED UI', 'API REST'],
    features: [
      'Interface escura e modo AMOLED com foco total em conforto visual',
      'Canal direto de solicitações de conteúdo para assinantes',
      'Acesso autenticado, tela cheia e atualização rápida',
      'Diferencial exclusivo que aumenta fidelização dos clientes de IPTV',
    ],
    demoMetrics: [
      { label: 'Modos', value: 'Dark & AMOLED' },
      { label: 'Hospedagem', value: 'Vercel Edge' },
      { label: 'Fidelização', value: 'Área VIP' },
    ],
    whatsappTopic: 'o portal de pedidos ou plataforma personalizada para meu IPTV',
  },
];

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
    name: 'Plano Mensal',
    cycleLabel: '30 dias',
    months: 1,
    price1Screen: 30,
    price2Screens: 50,
    perks: [
      'Todos os Canais Abertos e Fechados 4K / FHD / HD',
      'Filmes e Séries VOD atualizados toda semana',
      'Esportes ao vivo: Premiere, ESPN, Combate, UFC e NBA',
      'Suporte rápido direto no WhatsApp',
    ],
  },
  {
    id: 'trimestral',
    name: 'Plano Trimestral',
    cycleLabel: '3 meses',
    months: 3,
    price1Screen: 80,
    price2Screens: 135,
    popular: true,
    savingsBadge: 'Mais Escolhido · Economize 11%',
    perks: [
      'Tudo do Mensal com servidores dedicados anti-travamento',
      'Prioridade em pedidos de filmes e séries sob demanda',
      'Guia de programação (EPG) completo + Canais Kids',
      'Configuração assistida na Smart TV, TV Box ou Celular',
    ],
  },
  {
    id: 'semestral',
    name: 'Plano Semestral',
    cycleLabel: '6 meses',
    months: 6,
    price1Screen: 150,
    price2Screens: 255,
    savingsBadge: 'Economize 17%',
    perks: [
      '6 meses de estabilidade com preço promocional travado',
      'Catálogo completo: Cinema, Novelas, Animes e Esportes 4K',
      'Troca de aplicativo sem custo caso mude de TV',
      'Atendimento VIP direto com J.A Software',
    ],
  },
  {
    id: 'anual',
    name: 'Plano Anual VIP',
    cycleLabel: '12 meses',
    months: 12,
    price1Screen: 270,
    price2Screens: 460,
    savingsBadge: 'Melhor Custo · 25% OFF',
    perks: [
      '1 ano inteiro pagando menos de R$ 22,50 por mês',
      'Acesso prioritário aos servidores Ultra-4K HDR',
      'Pedidos ilimitados de novos filmes e lançamentos',
      'Garantia de estabilidade e suporte contínuo o ano todo',
    ],
  },
];

export const IPTV_CHANNELS_PREVIEW = [
  { name: 'Esportes 4K Ao Vivo', count: '+120 canais', tag: 'Premiere · ESPN · UFC', color: '#10b981' },
  { name: 'Filmes Lançamentos', count: '+24.000 títulos', tag: '4K HDR · Dublado & Leg', color: '#22d3ee' },
  { name: 'Séries & Streamings', count: '+8.500 séries', tag: 'Catálogo Unificado', color: '#8b5cf6' },
  { name: 'Kids, Docs & 24h', count: '+400 canais', tag: 'Desenhos · 24h Sem Parar', color: '#f59e0b' },
];

export const IPTV_DEVICES = [
  'Smart TV Samsung & LG',
  'Android TV & Google TV',
  'TV Box & Fire TV Stick',
  'Celular Android & iPhone',
  'Computador & Notebook',
  'Roku TV & Chromecast',
];

export interface SimulatorServiceOption {
  id: string;
  title: string;
  subtitle: string;
  delivery: string;
  accent: string;
  modules: string[];
}

export const SIMULATOR_OPTIONS: SimulatorServiceOption[] = [
  {
    id: 'site-3d',
    title: 'Site 3D Interativo (Roll Scroll)',
    subtitle: 'Experiência imersiva com WebGL, avatar/elementos 3D e design escuro premium.',
    delivery: '7 a 15 dias',
    accent: '#22d3ee',
    modules: ['Câmera 3D no Scroll', 'Avatar ou Produto 3D', 'Modo Apresentação', 'Botão WhatsApp', 'SEO + Vercel'],
  },
  {
    id: 'site-loja',
    title: 'Site Profissional / Loja PWA',
    subtitle: 'Vitrine moderna instalável no celular para vender produtos, imóveis ou serviços.',
    delivery: '5 a 10 dias',
    accent: '#38bdf8',
    modules: ['Catálogo Dinâmico', 'Painel Admin', 'App Instalável (PWA)', 'Mapa Interativo', 'Pedido no WhatsApp'],
  },
  {
    id: 'sistema-gestao',
    title: 'Sistema Sob Medida / Dashboard',
    subtitle: 'Plataforma completa para gestão de frotas, financeiro, agendamentos ou CRM.',
    delivery: '10 a 25 dias',
    accent: '#8b5cf6',
    modules: ['Login & Perfis', 'Banco Supabase/Cloud', 'Dashboard KPIs', 'Cobrança PIX/Zap', 'Relatórios PDF'],
  },
  {
    id: 'iptv-assinatura',
    title: 'Assinatura IPTV 4K + Teste Grátis',
    subtitle: 'Liberação em minutos na sua TV ou celular com suporte completo.',
    delivery: 'Ativação em 5 min',
    accent: '#10b981',
    modules: ['Teste Grátis 4h', 'Canais 4K Anti-Freeze', 'Filmes & Séries VOD', 'Smart TV / TV Box', 'Suporte WhatsApp'],
  },
  {
    id: 'iptv-revenda',
    title: 'Painel de Gestão IPTV / Revenda',
    subtitle: 'Sistema IPTV Control Pro + Portal de Pedidos para profissionalizar sua operação.',
    delivery: 'Implantação Rápida',
    accent: '#f59e0b',
    modules: ['Dashboard Lucro Líquido', 'Fila de Vencimentos', 'Cobrança 1-Clique PIX', 'Portal de Pedidos', 'Marca Própria'],
  },
];

export const PROCESS_STEPS = [
  {
    step: '01',
    title: 'Diagnóstico & Ideia',
    desc: 'Conversamos no WhatsApp para entender seu negócio, objetivo de vendas ou plano de IPTV ideal.',
    accent: '#22d3ee',
  },
  {
    step: '02',
    title: 'Design Escuro & Protótipo 3D',
    desc: 'Definimos a identidade visual, fluxos, animações roll-scroll e elementos 3D sob medida.',
    accent: '#8b5cf6',
  },
  {
    step: '03',
    title: 'Engenharia & Integrações',
    desc: 'Construção com React, Next.js, Three.js, Supabase, automação WhatsApp e PIX com máxima velocidade.',
    accent: '#10b981',
  },
  {
    step: '04',
    title: 'Publicação & Suporte Real',
    desc: 'Colocamos no ar com domínio, SSL, performance otimizada e acompanhamento próximo após a entrega.',
    accent: '#f59e0b',
  },
];
