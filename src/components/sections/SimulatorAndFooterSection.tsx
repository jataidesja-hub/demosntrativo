import { useState } from 'react';
import {
  CheckCircle2,
  Code2,
  Github,
  MessageCircle,
  Rocket,
  Send,
  Sliders,
  Sparkles,
  UserCheck,
} from 'lucide-react';
import {
  BRAND_INFO,
  PROCESS_STEPS,
  SIMULATOR_OPTIONS,
  buildWhatsAppUrl,
} from '../../data/showcaseData';
import { AvatarTiltCard } from '../AvatarTiltCard';

export function SimulatorAndFooterSection() {
  const [selectedServiceId, setSelectedServiceId] = useState<string>(SIMULATOR_OPTIONS[0].id);
  const [selectedModules, setSelectedModules] = useState<string[]>([
    SIMULATOR_OPTIONS[0].modules[0],
    SIMULATOR_OPTIONS[0].modules[1],
    SIMULATOR_OPTIONS[0].modules[3],
  ]);
  const [clientName, setClientName] = useState('');
  const [projectIdea, setProjectIdea] = useState('');

  const activeService =
    SIMULATOR_OPTIONS.find((s) => s.id === selectedServiceId) ?? SIMULATOR_OPTIONS[0];

  const handleSelectService = (id: string) => {
    setSelectedServiceId(id);
    const next = SIMULATOR_OPTIONS.find((s) => s.id === id);
    if (next) {
      setSelectedModules(next.modules.slice(0, 3));
    }
  };

  const toggleModule = (mod: string) => {
    setSelectedModules((prev) =>
      prev.includes(mod) ? prev.filter((item) => item !== mod) : [...prev, mod]
    );
  };

  const buildBriefingMessage = () => {
    const lines = [
      `Olá ${BRAND_INFO.brandName}! Montei uma demonstração/pedido no seu site 3D:`,
      `• Solução: ${activeService.title}`,
      `• Prazo estimado visto: ${activeService.delivery}`,
      selectedModules.length > 0 ? `• Módulos desejados: ${selectedModules.join(', ')}` : null,
      clientName.trim() ? `• Meu nome/empresa: ${clientName.trim()}` : null,
      projectIdea.trim() ? `• Detalhes: ${projectIdea.trim()}` : null,
      'Podemos conversar?',
    ].filter(Boolean);
    return lines.join('\n');
  };

  return (
    <>
      {/* ==================== CHAPTER 4: SIMULADOR DE PROJETO / PEDIDO ==================== */}
      <section
        id="simulador"
        data-chapter-id="simulador"
        className="relative min-h-screen py-24 px-4 sm:px-6 flex items-center"
      >
        <div className="max-w-7xl mx-auto w-full">
          <div className="max-w-3xl mb-10">
            <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-widest text-amber-400 mb-3">
              <Sliders className="w-4 h-4" />
              <span>Capítulo 05 · Simulador Interativo de Orçamento & Pedido</span>
            </div>
            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
              Monte seu projeto ou pedido de IPTV em{' '}
              <span className="text-amber-300">30 segundos</span>
            </h2>
            <p className="text-slate-300/90 mt-3 text-sm sm:text-base leading-relaxed">
              Escolha o tipo de solução, marque os recursos que deseja e envie o resumo pronto
              direto para o meu WhatsApp.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* Step 1: Service Picker */}
            <div className="lg:col-span-5 space-y-3">
              {SIMULATOR_OPTIONS.map((opt) => {
                const active = opt.id === selectedServiceId;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() => handleSelectService(opt.id)}
                    className={`w-full text-left rounded-2xl p-4 transition-all cursor-pointer border ${
                      active
                        ? 'glass-panel-glow border-cyan-400/50 translate-x-1'
                        : 'glass-panel border-white/10 hover:border-white/25'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-display font-bold text-base text-white">
                        {opt.title}
                      </span>
                      <span
                        className="text-[11px] font-mono-num px-2.5 py-0.5 rounded-full shrink-0"
                        style={{
                          color: opt.accent,
                          backgroundColor: `${opt.accent}1c`,
                        }}
                      >
                        {opt.delivery}
                      </span>
                    </div>
                    <p className="text-xs text-slate-400 mt-1.5 leading-relaxed">
                      {opt.subtitle}
                    </p>
                  </button>
                );
              })}
            </div>

            {/* Step 2 & 3: Module Toggles + Summary */}
            <div className="lg:col-span-7 glass-panel-glow rounded-3xl p-6 sm:p-8 space-y-6 border border-amber-400/25">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-white/10">
                <div>
                  <div className="text-[11px] font-mono-num uppercase tracking-wider text-amber-300">
                    Escopo Selecionado
                  </div>
                  <h3 className="font-display text-2xl font-bold text-white mt-0.5">
                    {activeService.title}
                  </h3>
                </div>
                <span className="px-3 py-1 rounded-xl bg-white/5 border border-white/10 text-xs font-mono-num text-cyan-300">
                  Entrega: {activeService.delivery}
                </span>
              </div>

              {/* Modules */}
              <div>
                <div className="text-xs font-semibold uppercase tracking-wider text-slate-400 mb-3">
                  Marque os módulos que você precisa:
                </div>
                <div className="flex flex-wrap gap-2.5">
                  {activeService.modules.map((mod) => {
                    const checked = selectedModules.includes(mod);
                    return (
                      <button
                        key={mod}
                        type="button"
                        onClick={() => toggleModule(mod)}
                        className={`inline-flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-semibold border transition-all cursor-pointer ${
                          checked
                            ? 'bg-cyan-500/20 border-cyan-400/50 text-cyan-100'
                            : 'bg-white/[0.03] border-white/10 text-slate-400 hover:text-white'
                        }`}
                      >
                        <CheckCircle2
                          className={`w-3.5 h-3.5 ${
                            checked ? 'text-cyan-300' : 'text-slate-600'
                          }`}
                        />
                        {mod}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Optional Name & Idea */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Seu nome ou empresa (opcional)
                  </label>
                  <input
                    type="text"
                    value={clientName}
                    onChange={(e) => setClientName(e.target.value)}
                    placeholder="Ex: Loja do João / Maria"
                    className="w-full rounded-xl bg-black/50 border border-white/12 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/60"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-300 mb-1.5">
                    Objetivo ou aparelho (opcional)
                  </label>
                  <input
                    type="text"
                    value={projectIdea}
                    onChange={(e) => setProjectIdea(e.target.value)}
                    placeholder="Ex: Site 3D escuro / Smart TV Samsung"
                    className="w-full rounded-xl bg-black/50 border border-white/12 px-3.5 py-2.5 text-sm text-white placeholder:text-slate-500 focus:outline-none focus:border-cyan-400/60"
                  />
                </div>
              </div>

              {/* Live WhatsApp Preview */}
              <div className="rounded-2xl bg-black/55 border border-white/10 p-4">
                <div className="text-[10px] font-mono-num uppercase tracking-wider text-emerald-400 mb-2">
                  Prévia da mensagem automática
                </div>
                <pre className="text-xs text-slate-300 whitespace-pre-wrap font-sans leading-relaxed">
                  {buildBriefingMessage()}
                </pre>
              </div>

              <a
                href={buildWhatsAppUrl(buildBriefingMessage())}
                target="_blank"
                rel="noopener noreferrer"
                className="w-full inline-flex items-center justify-center gap-2 py-3.5 px-6 rounded-2xl text-sm font-bold bg-gradient-to-r from-emerald-400 to-cyan-400 hover:from-emerald-300 hover:to-cyan-300 text-slate-950 shadow-xl shadow-emerald-500/20 transition-all"
              >
                <Send className="w-4 h-4" />
                Enviar Briefing no WhatsApp ({BRAND_INFO.whatsappDisplay})
              </a>
            </div>
          </div>
        </div>
      </section>

      {/* ==================== CHAPTER 5: SOBRE O CRIADOR & PROCESSO ==================== */}
      <section
        id="sobre"
        data-chapter-id="sobre"
        className="relative min-h-screen py-24 px-4 sm:px-6 flex items-center"
      >
        <div className="max-w-7xl mx-auto w-full grid grid-cols-1 lg:grid-cols-12 gap-10 items-center">
          <div className="lg:col-span-5 flex justify-center">
            <div className="w-full max-w-[360px]">
              <AvatarTiltCard
                imageSrc="/avatar/hero-3d.jpg"
                badgeText="Engenharia & Design"
                title={BRAND_INFO.brandName}
                subtitle="Código limpo, interfaces escuras cinematográficas, sistemas robustos em nuvem e atendimento direto sem intermediários."
                accent="violet"
                compact
              />
            </div>
          </div>

          <div className="lg:col-span-7 space-y-6">
            <div className="inline-flex items-center gap-2 text-xs font-mono-num uppercase tracking-widest text-purple-400">
              <UserCheck className="w-4 h-4" />
              <span>Capítulo 06 · Quem Desenvolve</span>
            </div>

            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight">
              Você fala direto com quem{' '}
              <span className="text-purple-300">projeta e programa</span>
            </h2>

            <p className="text-slate-300/90 text-sm sm:text-base leading-relaxed">
              Na <strong className="text-white">{BRAND_INFO.brandName}</strong>, cada projeto
              nasce do zero pensando em velocidade, estética moderna e resultado financeiro real —
              seja um site 3D interativo, um aplicativo PWA instalável, um sistema empresarial de
              frotas ou a ativação do seu IPTV 4K.
            </p>

            {/* 4-Step Process */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              {PROCESS_STEPS.map((item) => (
                <div
                  key={item.step}
                  className="glass-panel rounded-2xl p-5 border border-white/10"
                >
                  <div
                    className="font-mono-num text-xs font-bold mb-2"
                    style={{ color: item.accent }}
                  >
                    ETAPA {item.step}
                  </div>
                  <h3 className="font-display font-bold text-base text-white">{item.title}</h3>
                  <p className="text-xs text-slate-300/85 mt-1.5 leading-relaxed">{item.desc}</p>
                </div>
              ))}
            </div>

            {/* Core Tech Badges */}
            <div className="flex flex-wrap items-center gap-2 pt-2">
              <span className="inline-flex items-center gap-1.5 text-xs text-slate-400 mr-1">
                <Code2 className="w-3.5 h-3.5 text-cyan-400" />
                Stack Principal:
              </span>
              {[
                'React 19',
                'Next.js',
                'TypeScript',
                'Three.js / WebGL',
                'GSAP + Lenis',
                'Supabase',
                'Tailwind CSS',
                'Vercel',
              ].map((tech) => (
                <span
                  key={tech}
                  className="px-3 py-1 rounded-lg bg-white/[0.04] border border-white/10 text-xs font-mono-num text-slate-200"
                >
                  {tech}
                </span>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* ==================== CHAPTER 6: CONTATO & FOOTER ==================== */}
      <section
        id="contato"
        data-chapter-id="contato"
        className="relative py-24 px-4 sm:px-6"
      >
        <div className="max-w-5xl mx-auto">
          <div className="glass-panel-glow rounded-[2rem] p-8 sm:p-12 text-center relative overflow-hidden border border-cyan-400/30">
            <div className="inline-flex items-center gap-2 rounded-full bg-cyan-500/15 border border-cyan-400/35 px-4 py-1.5 text-xs font-semibold text-cyan-200 mb-5">
              <Rocket className="w-3.5 h-3.5" />
              <span>Pronto para tirar sua ideia do papel ou testar o IPTV 4K?</span>
            </div>

            <h2 className="font-display text-3xl sm:text-5xl font-bold text-white tracking-tight max-w-3xl mx-auto">
              Vamos criar algo que faça seu negócio se destacar hoje
            </h2>

            <p className="text-slate-300/90 text-sm sm:text-base mt-4 max-w-2xl mx-auto leading-relaxed">
              Chame agora no WhatsApp para orçamento sem compromisso de Sites 3D, Sistemas Sob
              Medida, Painéis PIX ou liberação imediata do Teste Grátis de IPTV 4K.
            </p>

            <div className="flex flex-wrap items-center justify-center gap-3.5 mt-8">
              <a
                href={buildWhatsAppUrl(
                  'Olá J.A Software! Acabei de ver sua demonstração 3D e quero conversar agora.'
                )}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-7 py-4 rounded-2xl font-bold text-sm sm:text-base bg-emerald-500 hover:bg-emerald-400 text-slate-950 shadow-2xl shadow-emerald-500/30 transition-all"
              >
                <MessageCircle className="w-5 h-5" />
                Chamar no WhatsApp · {BRAND_INFO.whatsappDisplay}
              </a>

              <a
                href={BRAND_INFO.repoUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-6 py-4 rounded-2xl font-semibold text-sm bg-white/6 hover:bg-white/12 text-white border border-white/15 transition-all"
              >
                <Github className="w-4 h-4 text-cyan-300" />
                GitHub · J.A Software
              </a>
            </div>

            <div className="mt-10 pt-6 border-t border-white/10 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-slate-400">
              <div className="inline-flex items-center gap-2">
                <Sparkles className="w-3.5 h-3.5 text-cyan-400" />
                <span>
                  © {new Date().getFullYear()} {BRAND_INFO.brandName} · Todos os direitos
                  reservados
                </span>
              </div>
              <div className="font-mono-num text-slate-500">{BRAND_INFO.location}</div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
