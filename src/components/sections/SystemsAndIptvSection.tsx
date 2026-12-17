import { useState } from 'react';
import { motion } from 'framer-motion';
import {
  Activity,
  ArrowUpRight,
  Check,
  Cpu,
  MessageCircle,
  Monitor,
  PlayCircle,
  ShieldCheck,
  Sparkles,
  Tv,
  Wifi,
  Zap,
} from 'lucide-react';
import {
  IPTV_CHANNELS_PREVIEW,
  IPTV_DEVICES,
  IPTV_PLANS,
  SYSTEM_PROJECTS,
  buildWhatsAppUrl,
  type ShowcaseProject,
} from '../../data/showcaseData';
import { AvatarTiltCard } from '../AvatarTiltCard';

interface SystemsAndIptvSectionProps {
  onSelectProject: (project: ShowcaseProject) => void;
}

type TelemetryMode = 'iptv-crm' | 'frotas' | 'financeiro';

const TELEMETRY_MODES: Record<
  TelemetryMode,
  {
    label: string;
    subtitle: string;
    kpis: Array<{ label: string; value: string; delta: string; color: string }>;
    bars: number[];
    statusNote: string;
  }
> = {
  'iptv-crm': {
    label: 'IPTV Control Pro · PIX',
    subtitle: 'Painel real de gestão de assinantes, vencimentos e lucro líquido',
    kpis: [
      { label: 'Faturamento Ativo', value: 'R$ 9.480', delta: '+18% mês', color: '#10b981' },
      { label: 'Lucro Líquido', value: 'R$ 7.426', delta: 'Custo R$ 6,50/cli', color: '#a855f7' },
      { label: 'Taxa Retenção', value: '94,2%', delta: 'WhatsApp PIX', color: '#22d3ee' },
    ],
    bars: [42, 58, 64, 71, 69, 82, 88, 95],
    statusNote: 'Fila de cobrança automática: 1 clique abre WhatsApp com mensagem + chave PIX.',
  },
  frotas: {
    label: 'CYMI & Macedo Frotas',
    subtitle: 'Agendamento de equipes, controle de frota e Diário de Bordo mobile',
    kpis: [
      { label: 'Veículos Ativos', value: '29 / 31', delta: '93,5% disp.', color: '#22d3ee' },
      { label: 'Agendamentos Hoje', value: '47', delta: '5 bases UF', color: '#8b5cf6' },
      { label: 'SOS Mobile', value: '0800 / 192', delta: '1-Toque Campo', color: '#f59e0b' },
    ],
    bars: [65, 72, 68, 84, 79, 91, 86, 94],
    statusNote: 'Sincronizado em tempo real com mapas interativos (Google Maps + Leaflet) e Supabase.',
  },
  financeiro: {
    label: 'Financeiro & Notas Pro',
    subtitle: 'Fluxo de caixa, emissão de notas Falcão Leenne e pedidos comerciais',
    kpis: [
      { label: 'Saldo Consolidado', value: 'R$ 42.190', delta: 'Atualizado', color: '#10b981' },
      { label: 'Notas Emitidas', value: '184', delta: 'PDF em 2s', color: '#38bdf8' },
      { label: 'Economia Operacional', value: '-68%', delta: 'Zero planilha', color: '#f59e0b' },
    ],
    bars: [38, 49, 55, 62, 74, 70, 85, 92],
    statusNote: 'Emissão estruturada de comprovantes e controle financeiro acessível no PC ou celular.',
  },
};

export function SystemsAndIptvSection({ onSelectProject }: SystemsAndIptvSectionProps) {
  const [telemetryMode, setTelemetryMode] = useState<TelemetryMode>('iptv-crm');
  const [screens, setScreens] = useState<1 | 2>(1);

  const activeTelemetry = TELEMETRY_MODES[telemetryMode];

  return (
    <>
      {/* ==================== CHAPTER 2: SISTEMAS SOB MEDIDA ==================== */}
      <section
        id="sistemas"
        data-chapter-id="sistemas"
        className="relative min-h-screen py-24 px-4 sm:px-6 flex items-center"
      >
        <div className="max-w-7xl mx-auto w-full space-y-10">
          {/* Header */}
          <div className="max-w-3xl">
            <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-widest text-violet-400 mb-3">
              <Cpu className="w-4 h-4" />
              <span>Capítulo 03 · Sistemas Web, Gestão & Automação</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
              Sistemas sob medida que{' '}
              <span className="text-violet-300">substituem planilhas e escalam lucro</span>
            </h2>
            <p className="text-slate-300/90 mt-3 text-sm sm:text-base leading-relaxed">
              Do controle de frotas e agendamentos com mapa até gestão financeira, emissão de
              notas e o <strong className="text-emerald-300">IPTV Control Pro</strong> com
              cobrança automática via PIX no WhatsApp.
            </p>
          </div>

          {/* Live Interactive Telemetry Preview Bar */}
          <div className="glass-panel-glow rounded-3xl p-5 sm:p-7 border border-violet-400/25">
            <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-5 border-b border-white/10">
              <div>
                <div className="inline-flex items-center gap-2 text-xs font-mono-num text-violet-300">
                  <Activity className="w-4 h-4 animate-pulse" />
                  <span>DEMONSTRAÇÃO AO VIVO · PAINEL INTERATIVO</span>
                </div>
                <p className="text-xs sm:text-sm text-slate-400 mt-1">
                  {activeTelemetry.subtitle}
                </p>
              </div>

              <div className="flex flex-wrap gap-2">
                {(Object.keys(TELEMETRY_MODES) as TelemetryMode[]).map((mode) => (
                  <button
                    key={mode}
                    type="button"
                    onClick={() => setTelemetryMode(mode)}
                    className={`px-3.5 py-2 rounded-xl text-xs font-semibold transition-all cursor-pointer ${
                      telemetryMode === mode
                        ? 'bg-violet-500/25 text-violet-200 border border-violet-400/50 shadow-lg shadow-violet-500/15'
                        : 'bg-white/5 text-slate-400 hover:text-white border border-white/10'
                    }`}
                  >
                    {TELEMETRY_MODES[mode].label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pt-5 items-center">
              {/* KPIs */}
              <div className="lg:col-span-7 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                {activeTelemetry.kpis.map((kpi) => (
                  <div
                    key={kpi.label}
                    className="rounded-2xl bg-black/45 border border-white/10 p-4"
                  >
                    <div className="text-[11px] uppercase tracking-wider text-slate-400">
                      {kpi.label}
                    </div>
                    <div
                      className="font-mono-num font-bold text-xl sm:text-2xl mt-1.5"
                      style={{ color: kpi.color }}
                    >
                      {kpi.value}
                    </div>
                    <div className="text-[11px] text-slate-400 mt-1">{kpi.delta}</div>
                  </div>
                ))}
              </div>

              {/* Animated Bar Graph */}
              <div className="lg:col-span-5 rounded-2xl bg-black/45 border border-white/10 p-4">
                <div className="flex items-center justify-between text-[11px] text-slate-400 mb-3">
                  <span className="font-mono-num uppercase">Evolução Operacional</span>
                  <span className="text-emerald-400 font-semibold">Online · Tempo Real</span>
                </div>
                <div className="h-20 flex items-end gap-2">
                  {activeTelemetry.bars.map((val, idx) => (
                    <div
                      key={idx}
                      className="flex-1 rounded-t-md transition-all duration-500"
                      style={{
                        height: `${val}%`,
                        background:
                          idx === activeTelemetry.bars.length - 1
                            ? 'linear-gradient(180deg, #22d3ee 0%, #8b5cf6 100%)'
                            : 'linear-gradient(180deg, rgba(139,92,246,0.7) 0%, rgba(34,211,238,0.22) 100%)',
                      }}
                    />
                  ))}
                </div>
                <p className="text-[11px] text-slate-300/80 mt-3">{activeTelemetry.statusNote}</p>
              </div>
            </div>
          </div>

          {/* Systems Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
            {SYSTEM_PROJECTS.map((project, idx) => (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 24 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.45, delay: idx * 0.05 }}
                onClick={() => onSelectProject(project)}
                className="group glass-panel rounded-3xl p-6 flex flex-col justify-between cursor-pointer hover:border-violet-400/45 transition-all duration-300 hover:-translate-y-1.5"
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-4">
                    <span
                      className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-semibold border"
                      style={{
                        color: project.accentColor,
                        borderColor: `${project.accentColor}45`,
                        backgroundColor: `${project.accentColor}15`,
                      }}
                    >
                      <Cpu className="w-3 h-3" />
                      {project.categoryLabel}
                    </span>
                    <span className="text-[11px] font-mono-num text-slate-400">
                      {project.highlightMetric}
                    </span>
                  </div>

                  <h3 className="font-display text-xl font-bold text-white group-hover:text-violet-200 transition-colors">
                    {project.name}
                  </h3>
                  <p className="text-sm text-slate-300/85 mt-2.5 leading-relaxed">
                    {project.summary}
                  </p>

                  <div className="flex flex-wrap gap-1.5 mt-4">
                    {project.stack.map((tech) => (
                      <span
                        key={tech}
                        className="px-2.5 py-1 rounded-lg bg-white/[0.04] border border-white/8 text-[11px] font-mono-num text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mt-6 pt-4 border-t border-white/8 flex items-center justify-between">
                  <span className="text-xs font-semibold text-violet-300 group-hover:text-violet-200">
                    Ver Arquitetura & Demo
                  </span>
                  <div className="w-8 h-8 rounded-xl bg-white/5 group-hover:bg-violet-500/20 border border-white/10 group-hover:border-violet-400/40 flex items-center justify-center text-slate-300 group-hover:text-violet-200 transition-all">
                    <ArrowUpRight className="w-4 h-4" />
                  </div>
                </div>
              </motion.article>
            ))}
          </div>
        </div>
      </section>

      {/* ==================== CHAPTER 3: VENDA DO MEU IPTV 4K ==================== */}
      <section
        id="iptv"
        data-chapter-id="iptv"
        className="relative min-h-screen py-24 px-4 sm:px-6 flex items-center"
      >
        <div className="max-w-7xl mx-auto w-full space-y-12">
          {/* Top Split Showcase with User's Full-Body 3D Character */}
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full bg-emerald-500/15 border border-emerald-400/35 px-4 py-1.5 text-xs font-semibold text-emerald-300">
                <Tv className="w-3.5 h-3.5" />
                <span>Capítulo 04 · Meu IPTV 4K Ultra-Estável</span>
              </div>

              <h2 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight leading-tight">
                Cinema, Esportes ao Vivo e +100 mil conteúdos em{' '}
                <span className="bg-gradient-to-r from-emerald-300 via-cyan-300 to-sky-400 bg-clip-text text-transparent">
                  4K Sem Travar
                </span>
              </h2>

              <p className="text-slate-300/90 text-sm sm:text-base leading-relaxed max-w-2xl">
                Além de desenvolver os sistemas de gestão e pedidos de IPTV, você assina comigo
                direto na fonte: servidor premium anti-freeze, liberação em minutos na sua TV ou
                celular e suporte humano de verdade no WhatsApp.
              </p>

              {/* Channel Preview Mini-Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                {IPTV_CHANNELS_PREVIEW.map((item) => (
                  <div
                    key={item.name}
                    className="glass-panel rounded-2xl p-4 flex items-center justify-between gap-3 border border-white/10"
                  >
                    <div>
                      <div className="font-display font-bold text-sm text-white">
                        {item.name}
                      </div>
                      <div className="text-[11px] text-slate-400 mt-0.5">{item.tag}</div>
                    </div>
                    <span
                      className="px-2.5 py-1 rounded-lg text-[11px] font-mono-num font-bold shrink-0"
                      style={{
                        color: item.color,
                        backgroundColor: `${item.color}1c`,
                        border: `1px solid ${item.color}40`,
                      }}
                    >
                      {item.count}
                    </span>
                  </div>
                ))}
              </div>

              {/* Device Compatibility */}
              <div className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-400">
                  <Monitor className="w-3.5 h-3.5 text-emerald-400" />
                  Funciona em todos os seus aparelhos
                </div>
                <div className="flex flex-wrap gap-2">
                  {IPTV_DEVICES.map((dev) => (
                    <span
                      key={dev}
                      className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-white/[0.04] border border-white/10 text-xs text-slate-200"
                    >
                      <Wifi className="w-3 h-3 text-emerald-400" />
                      {dev}
                    </span>
                  ))}
                </div>
              </div>

              {/* Free Test CTA */}
              <div className="flex flex-wrap items-center gap-3 pt-1">
                <a
                  href={buildWhatsAppUrl(
                    'Olá! Quero pedir meu TESTE GRÁTIS de 4 horas do IPTV 4K para experimentar na minha TV/celular.'
                  )}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-6 py-3.5 rounded-2xl font-bold text-sm bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-xl shadow-emerald-500/25 transition-all"
                >
                  <PlayCircle className="w-4 h-4" />
                  Pedir Teste Grátis (4 Horas)
                </a>
                <div className="inline-flex items-center gap-2 text-xs text-slate-300 px-3 py-2 rounded-xl bg-white/5 border border-white/10">
                  <ShieldCheck className="w-4 h-4 text-emerald-400" />
                  <span>Sem fidelidade · Ativação em 5 min</span>
                </div>
              </div>
            </div>

            {/* Right: Full-Body Action 3D Avatar */}
            <div className="lg:col-span-5 flex justify-center lg:justify-end">
              <div className="w-full max-w-[380px]">
                <AvatarTiltCard
                  imageSrc="/avatar/action-3d.jpg"
                  badgeText="IPTV 4K · Suporte Direto"
                  title="Ativação Rápida & Anti-Freeze"
                  subtitle="Acompanho sua instalação passo a passo na Smart TV, TV Box, Fire Stick ou celular + portal exclusivo de pedidos de filmes."
                  accent="emerald"
                />
              </div>
            </div>
          </div>

          {/* Plans Selector Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-2">
            <div>
              <h3 className="font-display text-2xl sm:text-3xl font-bold text-white">
                Escolha seu Plano de IPTV 4K
              </h3>
              <p className="text-xs sm:text-sm text-slate-400 mt-1">
                Alterne entre 1 Tela ou 2 Telas simultâneas e feche direto no WhatsApp com PIX.
              </p>
            </div>

            {/* 1 Screen / 2 Screens Switch */}
            <div className="inline-flex items-center p-1.5 rounded-2xl glass-panel border border-emerald-400/25 self-start">
              <button
                type="button"
                onClick={() => setScreens(1)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  screens === 1
                    ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/25'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                1 Tela Simultânea
              </button>
              <button
                type="button"
                onClick={() => setScreens(2)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  screens === 2
                    ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/25'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                2 Telas (Família)
              </button>
            </div>
          </div>

          {/* Plans Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-5">
            {IPTV_PLANS.map((plan) => {
              const price = screens === 1 ? plan.price1Screen : plan.price2Screens;
              const perMonth = (price / plan.months).toFixed(2).replace('.', ',');
              const waMsg = `Olá J.A Software! Quero assinar o IPTV 4K — ${plan.name} (${plan.cycleLabel}) para ${screens} ${
                screens === 1 ? 'tela' : 'telas'
              } no valor de R$ ${price},00.`;

              return (
                <div
                  key={plan.id}
                  className={`relative rounded-3xl p-6 flex flex-col justify-between transition-all duration-300 hover:-translate-y-1.5 ${
                    plan.popular
                      ? 'glass-panel-glow border-emerald-400/50 shadow-2xl shadow-emerald-500/15'
                      : 'glass-panel border-white/10 hover:border-emerald-400/35'
                  }`}
                >
                  {plan.savingsBadge && (
                    <div
                      className={`inline-flex items-center gap-1 self-start px-3 py-1 rounded-full text-[11px] font-bold mb-4 ${
                        plan.popular
                          ? 'bg-emerald-500 text-slate-950'
                          : 'bg-cyan-500/15 text-cyan-200 border border-cyan-400/35'
                      }`}
                    >
                      <Sparkles className="w-3 h-3" />
                      {plan.savingsBadge}
                    </div>
                  )}

                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <h4 className="font-display text-xl font-bold text-white">{plan.name}</h4>
                      <span className="text-xs font-mono-num text-slate-400">
                        {plan.cycleLabel}
                      </span>
                    </div>

                    <div className="mt-4 pb-4 border-b border-white/10">
                      <div className="flex items-baseline gap-1">
                        <span className="text-sm text-slate-400">R$</span>
                        <span className="font-mono-num text-4xl font-bold text-white">
                          {price}
                        </span>
                        <span className="text-xs text-slate-400">,00</span>
                      </div>
                      <div className="text-xs text-emerald-300/90 mt-1 font-mono-num">
                        {plan.months > 1
                          ? `Equivalente a R$ ${perMonth}/mês · ${screens} ${
                              screens === 1 ? 'tela' : 'telas'
                            }`
                          : `Acesso imediato · ${screens} ${screens === 1 ? 'tela' : 'telas'}`}
                      </div>
                    </div>

                    <ul className="space-y-2.5 mt-4">
                      {plan.perks.map((perk) => (
                        <li
                          key={perk}
                          className="flex items-start gap-2 text-xs sm:text-[13px] text-slate-200/90 leading-snug"
                        >
                          <Check className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
                          <span>{perk}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <a
                    href={buildWhatsAppUrl(waMsg)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`mt-6 w-full inline-flex items-center justify-center gap-2 py-3 px-4 rounded-2xl text-sm font-bold transition-all ${
                      plan.popular
                        ? 'bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-lg shadow-emerald-500/25'
                        : 'bg-white/8 hover:bg-emerald-500 hover:text-slate-950 text-white border border-white/12'
                    }`}
                  >
                    <Zap className="w-4 h-4" />
                    Assinar no WhatsApp
                  </a>
                </div>
              );
            })}
          </div>

          {/* Revenda / IPTV System Callout */}
          <div className="glass-panel rounded-3xl p-6 border border-cyan-400/25 flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
            <div>
              <div className="text-xs font-mono-num uppercase tracking-wider text-cyan-300">
                Para Revendedores & Gestores IPTV
              </div>
              <h4 className="font-display text-lg sm:text-xl font-bold text-white mt-1">
                Quer vender IPTV com o seu próprio painel de cobrança PIX e Portal de Pedidos?
              </h4>
              <p className="text-xs sm:text-sm text-slate-300/85 mt-1">
                Implanto para você o ecossistema completo <strong>IPTV Control Pro</strong> +{' '}
                <strong>PEDIDOS IPTV</strong> personalizado com a sua marca.
              </p>
            </div>
            <a
              href={buildWhatsAppUrl(
                'Olá J.A Software! Tenho interesse em revender IPTV ou adquirir o sistema IPTV Control Pro + Portal de Pedidos com minha marca.'
              )}
              target="_blank"
              rel="noopener noreferrer"
              className="shrink-0 inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-xs sm:text-sm font-bold bg-cyan-500/20 hover:bg-cyan-500/30 text-cyan-200 border border-cyan-400/40 transition-all"
            >
              <MessageCircle className="w-4 h-4" />
              Quero Sistema IPTV Próprio
            </a>
          </div>
        </div>
      </section>
    </>
  );
}
