/**
 * ============================================================================
 * Fabula — WIDGET MASCOTE RAPOSA EVOLUTIVO (8 NÍVEIS POR TEMPO DE LEITURA)
 * Arquivo JavaScript Único e Autocontido para Inclusão na Plataforma
 * ============================================================================
 */
(function () {
  if (window.FoxMascot) return;

  // 1. DADOS DOS 8 NÍVEIS DE EVOLUÇÃO
  const EVOLUTION_LEVELS = [
    {
      level: 1,
      name: 'Filhote Curioso',
      requiredMinutes: 0,
      timeLabel: '0 min',
      badgeColor: 'bg-orange-100 text-orange-700',
      description: 'Raposa laranja fofinha clássica com um brotinho de folha da sabedoria no topo da cabeça.',
      unlockPerk: 'Forma inicial + Broto da Sabedoria',
      quotes: [
        'Cada grande jornada começa na primeira página! 🌱🦊',
        'O que vamos descobrir na leitura de hoje? 📖✨',
        'Continue lendo para me ajudar a crescer! 🐾'
      ]
    },
    {
      level: 2,
      name: 'Raposa Leitora',
      requiredMinutes: 15,
      timeLabel: '15 min',
      badgeColor: 'bg-sky-100 text-sky-700',
      description: 'Ganha óculos redondos de leitura e um cachecol azul aconchegante para maratonas literárias.',
      unlockPerk: 'Óculos de Leitura + Cachecol Azul',
      quotes: [
        'Com esses óculos consigo enxergar cada detalhe da história! 👓📘',
        'Que capítulo envolvente! Meu cachecol está bem quentinho. 🧣',
        '15 minutos voaram! Vamos para o próximo trecho? ✨'
      ]
    },
    {
      level: 3,
      name: 'Exploradora de Histórias',
      requiredMinutes: 45,
      timeLabel: '45 min',
      badgeColor: 'bg-emerald-100 text-emerald-700',
      description: 'Ganha boina verde de exploradora, mochila de aventuras e uma lupa brilhante flutuante.',
      unlockPerk: 'Boina Verde + Lupa Brilhante + Mochila',
      quotes: [
        'Encontrei uma pista incrível neste parágrafo com minha lupa! 🔍🌿',
        'Minha mochila está cheia de histórias novas! 🎒🦊',
        '45 minutos explorando mundos literários! Vamos em frente! 🧭'
      ]
    },
    {
      level: 4,
      name: 'Guardiã dos Tomos',
      requiredMinutes: 120,
      timeLabel: '2 horas (120 min)',
      badgeColor: 'bg-blue-100 text-blue-700',
      description: 'Veste chapéu de erudita/maga azul-marinho com estrelas e conjura um grimório aberto flutuando ao lado.',
      unlockPerk: 'Chapéu Azul-Marinho + Grimório Aberto',
      quotes: [
        'O conhecimento é a verdadeira magia! Meu grimório está brilhando! 🧙‍♂️📖',
        '2 horas de leitura! Você já domina os tomos antigos! ✨',
        'Anotei as melhores citações no meu livro flutuante! 🔮'
      ]
    },
    {
      level: 5,
      name: 'Raposa Alquimista das Palavras',
      requiredMinutes: 300,
      timeLabel: '5 horas (300 min)',
      badgeColor: 'bg-purple-100 text-purple-700',
      description: 'Pelagem âmbar-violeta, monóculo dourado, frasco de tinta estelar flutuante e penas de escrita.',
      unlockPerk: 'Pelagem Âmbar-Violeta + Monóculo + Tinta Estelar',
      quotes: [
        'Misturando palavras e ideias com minha tinta estelar! 🧪✒️',
        'Meu monóculo dourado detectou uma obra-prima! 🧐✨',
        '5 horas transformando letras em sabedoria pura! 💜'
      ]
    },
    {
      level: 6,
      name: 'Raposa Estelar',
      requiredMinutes: 720,
      timeLabel: '12 horas (720 min)',
      badgeColor: 'bg-indigo-100 text-indigo-700',
      description: 'Pelagem cósmica índigo/dourada, joia lunar na testa e constelações orbitando ao redor.',
      unlockPerk: 'Pelagem Cósmica + Joia Lunar + Constelações',
      quotes: [
        'As histórias nos levam além das estrelas! 🌌🦊',
        '12 horas de imersão! Minha energia astral está radiante! ✨',
        'Cada livro aberto acende uma nova constelação! 🌠'
      ]
    },
    {
      level: 7,
      name: 'Sábia da Aurora',
      requiredMinutes: 1500,
      timeLabel: '25 horas (1500 min)',
      badgeColor: 'bg-teal-100 text-teal-800',
      description: 'Pelagem turquesa e rosa-aurora iridescente, coroa de cristais flutuantes e lanterna espiritual.',
      unlockPerk: 'Pelagem Aurora + Coroa de Cristais + Lanterna',
      quotes: [
        'A luz da aurora guia os leitores mais dedicados! 🏮💎',
        '25 horas de leitura! Os cristais ressoam com sua mente! 🌈🦊',
        'Minha lanterna espiritual ilumina até os livros mais profundos! ✨'
      ]
    },
    {
      level: 8,
      name: 'Kitsune Ancestral Suprema',
      requiredMinutes: 3000,
      timeLabel: '50 horas (3000 min)',
      badgeColor: 'bg-amber-100 text-amber-800',
      description: 'Forma mística branca e dourada com 5 caudas visíveis, auréola solar/celestial e chamas espirituais flutuantes.',
      unlockPerk: '5 Caudas Majestosas + Auréola Solar + Chamas',
      quotes: [
        'Alcançamos a sabedoria suprema dos grandes leitores! 👑🦊✨',
        'Minhas cinco caudas celebram suas 50 horas de leitura! 🔥🌟',
        'Você é uma lenda viva nesta biblioteca! Qual será nossa próxima obra? 📜'
      ]
    }
  ];

  // 2. BLOCO DE POSIÇÃO DA RAPOZA FABULA INJEÇÃO AUTOMÁTICA DE ESTILOS CSS NO <HEAD>
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    #fabula-widget-root {
      position: fixed;
      bottom: 60px;
      right: 22px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      user-select: none;
      -webkit-tap-highlight-color: transparent;
    }

    #fabula-widget-root .fabula-speech-bubble {
      position: relative;
      background: #ffffff;
      color: #0f172a;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      padding: 12px 16px;
      margin-bottom: 10px;
      max-width: 270px;
      font-size: 13px;
      line-height: 1.45;
      font-weight: 500;
      box-shadow: 0 12px 28px -6px rgba(15, 23, 42, 0.16), 0 4px 10px -2px rgba(15, 23, 42, 0.06);
      opacity: 0;
      transform: translateY(10px) scale(0.94);
      transform-origin: bottom right;
      pointer-events: none;
      transition: opacity 0.28s cubic-bezier(0.34, 1.56, 0.64, 1), transform 0.28s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    #fabula-widget-root .fabula-speech-bubble.visible {
      opacity: 1;
      transform: translateY(0) scale(1);
      pointer-events: auto;
    }

    #fabula-widget-root .fabula-speech-bubble::after {
      content: '';
      position: absolute;
      bottom: -6px;
      right: 40px;
      width: 12px;
      height: 12px;
      background: inherit;
      border-right: 1px solid #e2e8f0;
      border-bottom: 1px solid #e2e8f0;
      transform: rotate(45deg);
    }

    #fabula-widget-root .fabula-quick-menu {
      position: absolute;
      bottom: 146px;
      right: 0;
      width: 245px;
      background: #ffffff;
      color: #0f172a;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      padding: 10px;
      box-shadow: 0 18px 36px -8px rgba(15, 23, 42, 0.22);
      opacity: 0;
      transform: translateY(8px) scale(0.96);
      transform-origin: bottom right;
      pointer-events: none;
      transition: all 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);
      z-index: 10001;
    }

    #fabula-widget-root .fabula-quick-menu.open {
      opacity: 1;
      transform: translateY(0) scale(1);
      pointer-events: auto;
    }

    #fabula-widget-root .fabula-avatar-btn {
      position: relative;
      width: 112px;
      height: 112px;
      cursor: pointer;
      border: none;
      background: transparent;
      padding: 0;
      outline: none;
      transition: transform 0.22s cubic-bezier(0.34, 1.56, 0.64, 1);
    }

    #fabula-widget-root .fabula-avatar-btn:hover { transform: scale(1.06); }
    #fabula-widget-root .fabula-avatar-btn:active { transform: scale(0.95); }

    #fabula-widget-root .fabula-mini-hud {
      margin-top: 2px;
      background: rgba(255, 255, 255, 0.94);
      backdrop-filter: blur(8px);
      border: 1px solid #e2e8f0;
      border-radius: 9999px;
      padding: 4px 8px 4px 10px;
      display: flex;
      align-items: center;
      gap: 6px;
      box-shadow: 0 4px 14px rgba(15, 23, 42, 0.1);
      font-size: 11px;
      font-weight: 600;
      color: #334155;
    }

    #fabula-widget-root .fabula-hud-bar-wrap {
      width: 42px;
      height: 5px;
      background: #e2e8f0;
      border-radius: 9999px;
      overflow: hidden;
    }

    #fabula-widget-root .fabula-hud-bar-fill {
      height: 100%;
      width: 0%;
      background: linear-gradient(90deg, #f97316, #eab308);
      border-radius: 9999px;
      transition: width 0.4s ease;
    }

    #fabula-widget-root .fabula-hud-gear-btn {
      width: 20px;
      height: 20px;
      border-radius: 9999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: #f1f5f9;
      color: #475569;
      border: none;
      cursor: pointer;
      font-size: 11px;
      transition: background 0.2s ease, transform 0.2s ease;
    }

    #fabula-widget-root .fabula-hud-gear-btn:hover { background: #fed7aa; color: #c2410c; transform: rotate(30deg); }

    #fabula-widget-root .fabula-particles-layer {
      position: absolute;
      inset: -24px;
      pointer-events: none;
      overflow: visible;
    }

    #fabula-widget-root .fabula-particle {
      position: absolute;
      font-weight: 700;
      pointer-events: none;
      animation: fabulaFloatUp 1.45s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes fabulaFloatUp {
      0% { opacity: 0; transform: translateY(10px) scale(0.5) rotate(-8deg); }
      25% { opacity: 1; transform: translateY(-6px) scale(1.12) rotate(6deg); }
      100% { opacity: 0; transform: translateY(-48px) scale(0.85) rotate(-4deg); }
    }

    .fabula-body-anim { transform-origin: 60px 96px; animation: fabulaBreathe 3.2s ease-in-out infinite; }
    .fabula-head-anim { transform-origin: 60px 66px; animation: fabulaHeadIdle 3.2s ease-in-out infinite; }

    @keyframes fabulaBreathe {
      0%, 100% { transform: scaleY(1) scaleX(1); }
      50% { transform: scaleY(1.03) scaleX(0.985); }
    }

    @keyframes fabulaHeadIdle {
      0%, 100% { transform: translateY(0px) rotate(0deg); }
      50% { transform: translateY(-1.8px) rotate(1deg); }
    }

    .fabula-tail-anim { transform-origin: 80px 88px; animation: fabulaTailWag 2.4s ease-in-out infinite; }
    .fabula-tail-alt-anim { transform-origin: 40px 88px; animation: fabulaTailWagAlt 2.6s ease-in-out infinite; }
    .fabula-tail-mid-anim { transform-origin: 60px 86px; animation: fabulaTailWag 2.9s ease-in-out -0.8s infinite; }

    @keyframes fabulaTailWag {
      0%, 100% { transform: rotate(0deg); }
      25% { transform: rotate(8deg); }
      75% { transform: rotate(-6deg); }
    }

    @keyframes fabulaTailWagAlt {
      0%, 100% { transform: rotate(0deg); }
      25% { transform: rotate(-8deg); }
      75% { transform: rotate(6deg); }
    }

    .fabula-float-item { animation: fabulaGentleFloat 2.8s ease-in-out infinite; }
    .fabula-float-item-delay { animation: fabulaGentleFloat 3.1s ease-in-out 0.9s infinite; }

    @keyframes fabulaGentleFloat {
      0%, 100% { transform: translateY(0px); }
      50% { transform: translateY(-4px); }
    }

    .fabula-orbit-spin { transform-origin: 60px 62px; animation: fabulaSlowSpin 18s linear infinite; }

    @keyframes fabulaSlowSpin {
      from { transform: rotate(0deg); }
      to { transform: rotate(360deg); }
    }

    .fabula-pulse-glow { animation: fabulaGlowPulse 2.4s ease-in-out infinite; }

    @keyframes fabulaGlowPulse {
      0%, 100% { opacity: 0.55; transform: scale(1); }
      50% { opacity: 1; transform: scale(1.08); }
    }

    .fabula-state-happy .fabula-tail-anim { animation: fabulaTailWagFast 0.35s ease-in-out infinite !important; }

    @keyframes fabulaTailWagFast {
      0%, 100% { transform: rotate(-6deg); }
      50% { transform: rotate(17deg); }
    }

    .fabula-state-happy .fabula-whole-anim { animation: fabulaJumpHappy 0.55s cubic-bezier(0.34, 1.56, 0.64, 1); }

    @keyframes fabulaJumpHappy {
      0% { transform: translateY(0) scale(1, 1); }
      30% { transform: translateY(4px) scale(1.07, 0.93); }
      60% { transform: translateY(-11px) scale(0.95, 1.05); }
      85% { transform: translateY(2px) scale(1.02, 0.98); }
      100% { transform: translateY(0) scale(1, 1); }
    }

    .fabula-ear-l { transform-origin: 39px 38px; transition: transform 0.25s ease; }
    .fabula-ear-r { transform-origin: 81px 38px; transition: transform 0.25s ease; }

    .fabula-ear-twitch-l { animation: fabulaEarTwitchL 0.45s ease-in-out; }
    .fabula-ear-twitch-r { animation: fabulaEarTwitchR 0.45s ease-in-out; }

    @keyframes fabulaEarTwitchL {
      0%, 100% { transform: rotate(0deg); }
      40% { transform: rotate(-13deg); }
      70% { transform: rotate(4deg); }
    }

    @keyframes fabulaEarTwitchR {
      0%, 100% { transform: rotate(0deg); }
      40% { transform: rotate(13deg); }
      70% { transform: rotate(-4deg); }
    }

    .fabula-state-sleep .fabula-head-anim { animation: fabulaHeadSleep 4s ease-in-out infinite; }
    .fabula-state-sleep .fabula-tail-anim { animation: fabulaTailSleep 5s ease-in-out infinite; }
    .fabula-state-sleep .fabula-ear-l { transform: rotate(-9deg); }
    .fabula-state-sleep .fabula-ear-r { transform: rotate(9deg); }

    @keyframes fabulaHeadSleep {
      0%, 100% { transform: translateY(3px) rotate(-3deg); }
      50% { transform: translateY(5px) rotate(-5deg); }
    }

    @keyframes fabulaTailSleep {
      0%, 100% { transform: rotate(-4deg); }
      50% { transform: rotate(2deg); }
    }

    .fabula-cheek { transition: opacity 0.3s ease, transform 0.3s ease; }
    .fabula-state-happy .fabula-cheek { opacity: 0.95 !important; transform: scale(1.18); }
  `;
  document.head.appendChild(styleEl);

  // 3. SVG DEFINITIONS & BUILDER
  const svgDefsHTML = `
    <svg width="0" height="0" style="position:absolute; pointer-events:none;" aria-hidden="true">
      <defs>
        <filter id="fabula-drop-shadow" x="-20%" y="-15%" width="140%" height="145%">
          <feDropShadow dx="0" dy="4" stdDeviation="3.2" flood-color="#0f172a" flood-opacity="0.18" />
        </filter>
        <linearGradient id="fabula-fur-orange" x1="30" y1="20" x2="90" y2="105" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FF9248" />
          <stop offset="60%" stop-color="#F96815" />
          <stop offset="100%" stop-color="#D9480F" />
        </linearGradient>
        <linearGradient id="fabula-fur-cream" x1="60" y1="50" x2="60" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFFDF9" />
          <stop offset="100%" stop-color="#FDE8D0" />
        </linearGradient>
        <linearGradient id="fabula-fur-alchemist" x1="25" y1="15" x2="95" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F59E0B" />
          <stop offset="52%" stop-color="#9333EA" />
          <stop offset="100%" stop-color="#581C87" />
        </linearGradient>
        <linearGradient id="fabula-fur-alchemist-cream" x1="60" y1="50" x2="60" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FEF3C7" />
          <stop offset="100%" stop-color="#F3E8FF" />
        </linearGradient>
        <linearGradient id="fabula-fur-astral" x1="25" y1="15" x2="95" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#6366F1" />
          <stop offset="50%" stop-color="#4338CA" />
          <stop offset="100%" stop-color="#1E1B4B" />
        </linearGradient>
        <linearGradient id="fabula-fur-astral-cream" x1="60" y1="50" x2="60" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#EEF2FF" />
          <stop offset="100%" stop-color="#C7D2FE" />
        </linearGradient>
        <linearGradient id="fabula-fur-aurora" x1="22" y1="18" x2="98" y2="106" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#2DD4BF" />
          <stop offset="55%" stop-color="#0EA5E9" />
          <stop offset="100%" stop-color="#EC4899" />
        </linearGradient>
        <linearGradient id="fabula-fur-aurora-cream" x1="60" y1="48" x2="60" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F0FDFA" />
          <stop offset="100%" stop-color="#FCE7F3" />
        </linearGradient>
        <linearGradient id="fabula-fur-celestial" x1="30" y1="15" x2="90" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFFFFF" />
          <stop offset="65%" stop-color="#FEF9EC" />
          <stop offset="100%" stop-color="#FDE68A" />
        </linearGradient>
        <linearGradient id="fabula-gold-trim" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FDE047" />
          <stop offset="50%" stop-color="#F59E0B" />
          <stop offset="100%" stop-color="#D97706" />
        </linearGradient>
      </defs>
    </svg>
  `;

  function buildFoxSVG(level) {
    let furMain = 'url(#fabula-fur-orange)';
    let furLight = 'url(#fabula-fur-cream)';
    let earInner = '#3B2318';
    let pawColor = '#3B2318';
    let cheekColor = '#FF758F';

    if (level === 5) {
      furMain = 'url(#fabula-fur-alchemist)';
      furLight = 'url(#fabula-fur-alchemist-cream)';
      earInner = '#3B0764';
      pawColor = '#4C1D95';
      cheekColor = '#E879F9';
    } else if (level === 6) {
      furMain = 'url(#fabula-fur-astral)';
      furLight = 'url(#fabula-fur-astral-cream)';
      earInner = '#1E1B4B';
      pawColor = '#312E81';
      cheekColor = '#A78BFA';
    } else if (level === 7) {
      furMain = 'url(#fabula-fur-aurora)';
      furLight = 'url(#fabula-fur-aurora-cream)';
      earInner = '#115E59';
      pawColor = '#0F766E';
      cheekColor = '#F472B6';
    } else if (level === 8) {
      furMain = 'url(#fabula-fur-celestial)';
      furLight = '#FFFFFF';
      earInner = '#F59E0B';
      pawColor = '#F59E0B';
      cheekColor = '#FBBF24';
    }

    let backExtras = '';
    if (level === 3) {
      backExtras = `<g transform="translate(26, 70)"><rect x="0" y="0" width="15" height="22" rx="6" fill="#15803D" stroke="#14532D" stroke-width="1.4" /><path d="M2 8 L13 8" stroke="#FBBF24" stroke-width="2" /></g>`;
    } else if (level === 6) {
      backExtras = `<circle cx="60" cy="64" r="46" fill="none" stroke="#818CF8" stroke-width="1.1" stroke-dasharray="3 5" opacity="0.6" class="fabula-orbit-spin" />`;
    } else if (level === 7) {
      backExtras = `<circle cx="60" cy="62" r="45" fill="none" stroke="#2DD4BF" stroke-width="1.2" stroke-dasharray="6 4" opacity="0.55" class="fabula-orbit-spin" />`;
    } else if (level === 8) {
      backExtras = `
        <circle cx="60" cy="54" r="43" fill="none" stroke="url(#fabula-gold-trim)" stroke-width="2.4" opacity="0.8" class="fabula-pulse-glow" />
        <circle cx="60" cy="54" r="48" fill="none" stroke="#FDE047" stroke-width="1.1" stroke-dasharray="4 4" opacity="0.7" class="fabula-orbit-spin" />
        <g class="fabula-tail-alt-anim"><path d="M44 90 C20 92, 3 77, 8 57 C11 45, 26 46, 35 58 C42 68, 46 79, 44 90 Z" fill="url(#fabula-fur-celestial)" stroke="#F59E0B" stroke-width="1.1" /></g>
        <g class="fabula-tail-alt-anim" style="animation-delay: -0.7s;"><path d="M48 84 C26 74, 10 52, 20 34 C26 24, 40 29, 45 44 C49 56, 50 72, 48 84 Z" fill="url(#fabula-fur-celestial)" stroke="#F59E0B" stroke-width="1.1" /></g>
        <g class="fabula-tail-anim" style="animation-delay: -0.5s;"><path d="M72 84 C94 74, 110 52, 100 34 C94 24, 80 29, 75 44 C71 56, 70 72, 72 84 Z" fill="url(#fabula-fur-celestial)" stroke="#F59E0B" stroke-width="1.1" /></g>
        <g class="fabula-tail-mid-anim"><path d="M56 80 C48 56, 51 26, 60 16 C69 26, 72 56, 64 80 Z" fill="url(#fabula-fur-celestial)" stroke="#F59E0B" stroke-width="1.1" /></g>
      `;
    }

    let tailTipFill = furLight;
    if (level === 5 || level === 6) tailTipFill = '#FDE047';
    if (level === 7) tailTipFill = '#F472B6';
    if (level === 8) tailTipFill = '#F59E0B';
    const tailStroke = level === 8 ? 'stroke="#F59E0B" stroke-width="1.2"' : (level >= 6 ? 'stroke="#818CF8" stroke-width="0.9"' : '');

    let bodyAccessories = '';
    if (level === 2) {
      bodyAccessories = `<path d="M39 74 Q60 84 81 74 L83 81 Q60 91 37 81 Z" fill="#2563EB" /><path d="M66 79 L73 96 L64 98 L59 82 Z" fill="#1D4ED8" />`;
    } else if (level === 3) {
      bodyAccessories = `<path d="M40 74 Q60 83 80 74 L82 79 Q60 88 38 79 Z" fill="#16A34A" /><circle cx="60" cy="82" r="2.8" fill="#FBBF24" />`;
    } else if (level === 4) {
      bodyAccessories = `<path d="M38 74 Q60 85 82 74 L85 82 Q60 93 35 82 Z" fill="#1E3A8A" stroke="#FBBF24" stroke-width="1.2" /><circle cx="60" cy="83" r="3.2" fill="#FBBF24" />`;
    } else if (level === 5) {
      bodyAccessories = `<path d="M39 74 Q60 84 81 74 L83 81 Q60 91 37 81 Z" fill="#6B21A8" stroke="#F59E0B" stroke-width="1.1" />`;
    } else if (level === 7) {
      bodyAccessories = `<path d="M40 75 Q60 85 80 75" stroke="#2DD4BF" stroke-width="3" stroke-linecap="round" fill="none" />`;
    } else if (level === 8) {
      bodyAccessories = `<path d="M41 75 Q60 85 79 75" stroke="url(#fabula-gold-trim)" stroke-width="3" stroke-linecap="round" fill="none" /><circle cx="60" cy="81" r="3.5" fill="#FDE047" stroke="#D97706" stroke-width="1" />`;
    }

    let headAccessories = '';
    if (level === 1) {
      headAccessories = `<g class="fabula-float-item"><path d="M60 30 Q60 21 63 18" stroke="#16A34A" stroke-width="2.2" stroke-linecap="round" fill="none" /><path d="M62 20 C67 14, 74 16, 71 22 C68 25, 63 23, 62 20 Z" fill="#22C55E" /></g>`;
    } else if (level === 2) {
      headAccessories = `<g stroke="#1E293B" stroke-width="2" fill="rgba(255,255,255,0.18)"><circle cx="44" cy="54" r="9.2" /><circle cx="76" cy="54" r="9.2" /><path d="M53.2 54 Q60 51.5 66.8 54" fill="none" /></g>`;
    } else if (level === 3) {
      headAccessories = `<g transform="translate(2, -1)"><path d="M38 33 C38 22, 76 19, 82 30 C84 34, 68 36, 44 35 Z" fill="#15803D" stroke="#14532D" stroke-width="1.3" /><circle cx="48" cy="29" r="2.2" fill="#FBBF24" /></g>`;
    } else if (level === 4) {
      headAccessories = `<g transform="translate(0, -2)"><ellipse cx="60" cy="31" rx="25" ry="5.5" fill="#172554" stroke="#FBBF24" stroke-width="1.2" /><path d="M44 30 L57 6 C59 3, 62 4, 64 7 L76 30 Z" fill="#1E3A8A" /></g>`;
    } else if (level === 5) {
      headAccessories = `<g><circle cx="76" cy="54" r="9.4" stroke="#F59E0B" stroke-width="2.2" fill="rgba(253, 224, 71, 0.14)" /><path d="M85.4 55 Q91 63 87 74" stroke="#F59E0B" stroke-width="1.3" stroke-dasharray="2 2" fill="none" /></g>`;
    } else if (level === 6) {
      headAccessories = `<path d="M60 36 L63.5 41.5 L60 47 L56.5 41.5 Z" fill="#FDE047" stroke="#F59E0B" stroke-width="1" />`;
    } else if (level === 7) {
      headAccessories = `<g class="fabula-float-item"><path d="M60 16 L63.5 23 L60 28 L56.5 23 Z" fill="#2DD4BF" stroke="#FFFFFF" stroke-width="1" /></g>`;
    } else if (level === 8) {
      headAccessories = `<path d="M60 36 C63 39, 63 44, 60 46 C57 44, 57 39, 60 36 Z" fill="#F59E0B" /><path d="M44 31 L52 24 L60 30 L68 24 L76 31" stroke="url(#fabula-gold-trim)" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" fill="none" />`;
    }

    let floatingItems = '';
    if (level === 3) {
      floatingItems = `<g class="fabula-float-item" transform="translate(8, 52)"><circle cx="11" cy="11" r="7.5" fill="#E0F2FE" stroke="#F59E0B" stroke-width="2.4" /><path d="M16.5 16.5 L23 23" stroke="#78350F" stroke-width="3.2" stroke-linecap="round" /></g>`;
    } else if (level === 4) {
      floatingItems = `<g class="fabula-float-item" transform="translate(8, 56)"><path d="M2 10 L13 7 L13 21 L2 24 Z" fill="#FFFBEB" stroke="#1D4ED8" stroke-width="1.5" /><path d="M24 10 L13 7 L13 21 L24 24 Z" fill="#FEF3C7" stroke="#1D4ED8" stroke-width="1.5" /></g>`;
    } else if (level === 5) {
      floatingItems = `<g class="fabula-float-item" transform="translate(8, 52)"><rect x="6" y="11" width="12" height="13" rx="4" fill="#9333EA" stroke="#FDE047" stroke-width="1.4" /><path d="M13 10 Q21 2 25 1 Q22 8 14 11 Z" fill="#FDE047" stroke="#D97706" stroke-width="0.9" /></g>`;
    } else if (level === 6) {
      floatingItems = `<g class="fabula-float-item" fill="#FDE047"><path d="M16 36 L18 41 L23 43 L18 45 L16 50 L14 45 L9 43 L14 41 Z" /></g>`;
    } else if (level === 7) {
      floatingItems = `<g class="fabula-float-item" transform="translate(8, 48)"><path d="M7 9 L17 9 L19 21 L5 21 Z" fill="#CCFBF1" stroke="#0D9488" stroke-width="1.5" /><circle cx="12" cy="15" r="3.2" fill="#F472B6" class="fabula-pulse-glow" /></g>`;
    } else if (level === 8) {
      floatingItems = `<g class="fabula-float-item"><path d="M17 44 C21 36, 25 42, 23 49 C21 54, 14 54, 13 49 C12 45, 15 41, 17 44 Z" fill="#FDE047" stroke="#F59E0B" stroke-width="1" /></g>`;
    }

    const bodyStroke = level === 8 ? 'stroke="#F59E0B" stroke-width="1.1"' : '';

    return `
      <svg id="fabula-svg" viewBox="0 0 120 120" width="112" height="112" fill="none" xmlns="http://www.w3.org/2000/svg" style="overflow: visible;">
        <ellipse cx="60" cy="112" rx="28" ry="5.2" fill="#0F172A" opacity="0.14" />
        <g class="fabula-whole-anim" filter="url(#fabula-drop-shadow)">
          ${backExtras}
          <g class="fabula-tail-anim">
            <path d="M77 88 C98 86, 114 70, 108 51 C104 39, 89 41, 82 54 C76 65, 73 77, 77 88 Z" fill="${furMain}" ${tailStroke} />
            <path d="M108 51 C105 42, 95 41, 89 47 C93 52, 92 57, 97 58 C101 59, 105 56, 108 51 Z" fill="${tailTipFill}" />
          </g>
          <g class="fabula-body-anim">
            <path d="M40 74 C36 86, 37 104, 47 107 L73 107 C83 104, 84 86, 80 74 Z" fill="${furMain}" ${bodyStroke} />
            <path d="M48 75 C46 86, 48 102, 60 104 C72 102, 74 86, 72 75 Z" fill="${furLight}" />
            <path d="M55 77 L60 83 L65 77" stroke="${furLight}" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" />
            ${bodyAccessories}
            <rect x="46" y="96" width="10" height="12" rx="5" fill="${pawColor}" />
            <rect x="64" y="96" width="10" height="12" rx="5" fill="${pawColor}" />
          </g>
          <g class="fabula-head-anim">
            <g id="fabula-ear-left" class="fabula-ear-l">
              <path d="M43 44 L26 16 C25 14, 28 12, 30 13 L53 33 Z" fill="${furMain}" ${bodyStroke} stroke-linejoin="round" />
              <path d="M42 40 L30 20 L49 34 Z" fill="${earInner}" />
            </g>
            <g id="fabula-ear-right" class="fabula-ear-r">
              <path d="M77 44 L94 16 C95 14, 92 12, 90 13 L67 33 Z" fill="${furMain}" ${bodyStroke} stroke-linejoin="round" />
              <path d="M78 40 L90 20 L71 34 Z" fill="${earInner}" />
            </g>
            <path d="M27 56 C27 37, 42 29, 60 29 C78 29, 93 37, 93 56 C93 71, 79 80, 60 80 C41 80, 27 71, 27 56 Z" fill="${furMain}" ${bodyStroke} />
            <path d="M28 59 C34 57, 44 59, 52 64 C56 66, 58 56, 60 56 C62 56, 64 66, 68 64 C76 59, 86 57, 92 59 C90 73, 76 80, 60 80 C44 80, 30 73, 28 59 Z" fill="${furLight}" />
            <ellipse class="fabula-cheek" cx="38" cy="64" rx="5.2" ry="3" fill="${cheekColor}" opacity="0.55" />
            <ellipse class="fabula-cheek" cx="82" cy="64" rx="5.2" ry="3" fill="${cheekColor}" opacity="0.55" />
            <g id="fabula-eyes-open">
              <circle cx="44" cy="54" r="6" fill="#231712" /><g id="fabula-pupil-left"><circle cx="45.8" cy="52.2" r="2.2" fill="#FFFFFF" /></g>
              <circle cx="76" cy="54" r="6" fill="#231712" /><g id="fabula-pupil-right"><circle cx="77.8" cy="52.2" r="2.2" fill="#FFFFFF" /></g>
            </g>
            <g id="fabula-eyes-happy" style="display: none;">
              <path d="M38 55 Q44 48 50 55" stroke="#231712" stroke-width="3" stroke-linecap="round" fill="none" />
              <path d="M70 55 Q76 48 82 55" stroke="#231712" stroke-width="3" stroke-linecap="round" fill="none" />
            </g>
            <g id="fabula-eyes-closed" style="display: none;">
              <path d="M38 54 Q44 59 50 54" stroke="#231712" stroke-width="2.6" stroke-linecap="round" fill="none" />
              <path d="M70 54 Q76 59 82 54" stroke="#231712" stroke-width="2.6" stroke-linecap="round" fill="none" />
            </g>
            <ellipse cx="60" cy="63.5" rx="4" ry="2.8" fill="#231712" />
            <path id="fabula-mouth-normal" d="M55.5 68 Q58 70.5 60 68 Q62 70.5 64.5 68" stroke="#231712" stroke-width="2" stroke-linecap="round" fill="none" />
            <path id="fabula-mouth-happy" d="M55.5 67.5 Q60 74.5 64.5 67.5 Z" fill="#FB7185" stroke="#231712" stroke-width="1.6" style="display: none;" />
            ${headAccessories}
          </g>
          ${floatingItems}
        </g>
      </svg>
    `;
  }

 

  // 4. HTML DO WIDGET FLUTUANTE (Com o Botão de Minimizar em formato de casinha 🏠)
  const widgetHTML = `
    <div id="fabula-widget-root" aria-live="polite">
      <div id="fabula-quick-menu" class="fabula-quick-menu" role="menu">
        <div style="display:flex; align-items:center; justify-content:space-between; padding:4px 6px 8px 6px; border-bottom:1px solid #e2e8f0; margin-bottom:6px;">
          <span style="font-size:11px; font-weight:bold; text-transform:uppercase; color:#94a3b8;">Suas Raposas (Visualização)</span>
          <button type="button" id="fabula-close-menu" style="background:none; border:none; cursor:pointer; font-size:12px; color:#94a3b8;">✕</button>
        </div>
        
        <div id="fabula-quick-menu-list" style="display:flex; flex-direction:column; gap:4px; max-height:220px; overflow-y:auto;"></div>
      </div>
      <div id="fabula-speech-bubble" class="fabula-speech-bubble">Estou apenas observando seu progresso! 🦊✨</div>
      <div class="fabula-avatar-container">
        <button id="fabula-minimize-btn" class="fabula-minimize-btn" type="button" title="Minimizar (Entrar na casinha)">🏠</button>
        <button id="fabula-avatar-btn" class="fabula-avatar-btn" type="button" aria-label="Interagir com Fabula" title="Clique para carinho • Botão direito para trocar raposa">
          <div id="fabula-particles-layer" class="fabula-particles-layer"></div>
          <div id="fabula-svg-mount"></div>
        </button>
      </div>
      <div class="fabula-mini-hud" title="Nível atual (Modo Leitura Sincronizado)">
        <span id="fabula-hud-level" style="color:#ea580c; font-weight:bold;">Nv.1</span>
        <span id="fabula-hud-name" style="font-size:10px; color:#64748b; max-width:110px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">Filhote Curioso</span>
        <button type="button" id="fabula-gear-btn" class="fabula-hud-gear-btn" title="Selecionar raposa desbloqueada">⚙️</button>
      </div>
    </div>
  `;

  const container = document.createElement('div');
  container.innerHTML = svgDefsHTML + widgetHTML;
  document.body.appendChild(container);

  // 5. CONTROLADOR PRINCIPAL (window.FoxMascot)
  const STORAGE_KEY = 'fabula_fox_reading_progress_v2';

  const FoxMascot = {
    state: 'idle',
    totalSeconds: 0,
    maxUnlockedLevel: 1,
    equippedLevel: 1,
    isReadingActive: true,
    bubbleTimer: null,
    sleepTimer: null,
    zzzInterval: null,
    inactivityDelay: 28000,
    els: {},

    init() {
      this.loadState();
      this.els = {
        root: document.getElementById('fabula-widget-root'),
        btn: document.getElementById('fabula-avatar-btn'),
        svgMount: document.getElementById('fabula-svg-mount'),
        bubble: document.getElementById('fabula-speech-bubble'),
        particles: document.getElementById('fabula-particles-layer'),
        quickMenu: document.getElementById('fabula-quick-menu'),
        quickMenuList: document.getElementById('fabula-quick-menu-list'),
        gearBtn: document.getElementById('fabula-gear-btn'),
        closeMenuBtn: document.getElementById('fabula-close-menu'),
        hudLevel: document.getElementById('fabula-hud-level'),
        hudProgress: document.getElementById('fabula-hud-progress'),
        hudTime: document.getElementById('fabula-hud-time')
      };

      this.renderSVG();
      this.renderQuickMenu();
      this.updateHUD();
      this.bindEvents();
      this.startClock();
      this.startBlink();
      this.startEarTwitch();
      this.resetInactivity();

      setTimeout(() => {
        const lvlData = this.getLevelData(this.equippedLevel);
        this.say(`Olá! Sou a Fabula (${lvlData.name}). Pronta para ler com você! 🦊📖`, 5000);
      }, 700);
    },

    loadState() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          this.totalSeconds = Number(p.totalSeconds) || 0;
          this.maxUnlockedLevel = this.calcUnlocked(this.totalSeconds);
          this.equippedLevel = Math.min(Number(p.equippedLevel) || 1, this.maxUnlockedLevel);
        }
      } catch (e) {}
    },

    saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          totalSeconds: this.totalSeconds,
          equippedLevel: this.equippedLevel
        }));
      } catch (e) {}
    },

    calcUnlocked(seconds) {
      const mins = seconds / 60;
      let unlocked = 1;
      for (const l of EVOLUTION_LEVELS) {
        if (mins >= l.requiredMinutes) unlocked = l.level;
      }
      return unlocked;
    },

    getLevelData(level) {
      return EVOLUTION_LEVELS.find(l => l.level === level) || EVOLUTION_LEVELS[0];
    },

    renderSVG() {
      this.els.svgMount.innerHTML = buildFoxSVG(this.equippedLevel);
      this.els.eyesOpen = document.getElementById('fabula-eyes-open');
      this.els.eyesHappy = document.getElementById('fabula-eyes-happy');
      this.els.eyesClosed = document.getElementById('fabula-eyes-closed');
      this.els.mouthNormal = document.getElementById('fabula-mouth-normal');
      this.els.mouthHappy = document.getElementById('fabula-mouth-happy');
      this.els.pupilL = document.getElementById('fabula-pupil-left');
      this.els.pupilR = document.getElementById('fabula-pupil-right');
      this.els.earL = document.getElementById('fabula-ear-left');
      this.els.earR = document.getElementById('fabula-ear-right');
    },

    startClock() {
      setInterval(() => {
        if (!this.isReadingActive || document.hidden) return;
        this.totalSeconds += 1;
        this.checkEvolution();
        this.updateHUD();
        if (this.totalSeconds % 10 === 0) this.saveState();
      }, 1000);
    },

    addReadingMinutes(minutes) {
      if (this.state === 'sleep') this.wakeUp();
      this.totalSeconds += Math.max(0, Math.round(Number(minutes || 0) * 60));
      const evolved = this.checkEvolution();
      this.saveState();
      this.updateHUD();
      this.renderQuickMenu();
      if (!evolved) {
        this.spawnParticles(['📖', '✨'], 3);
        this.say(`+${minutes} min de leitura registrados! 🦊📚`, 3500);
      }
    },

    setReadingMinutes(totalMinutes) {
      this.totalSeconds = Math.max(0, Math.round(Number(totalMinutes || 0) * 60));
      this.maxUnlockedLevel = this.calcUnlocked(this.totalSeconds);
      this.equippedLevel = this.maxUnlockedLevel;
      this.saveState();
      this.renderSVG();
      this.renderQuickMenu();
      this.updateHUD();
    },

    checkEvolution() {
      const newMax = this.calcUnlocked(this.totalSeconds);
      if (newMax > this.maxUnlockedLevel) {
        this.maxUnlockedLevel = newMax;
        this.equippedLevel = newMax;
        this.renderSVG();
        this.renderQuickMenu();
        this.saveState();
        const lvlData = this.getLevelData(newMax);
        this.pet(false);
        this.spawnParticles(['🎉', '✨', '🌟', '🦊', '👑'], 10);
        this.say(`NOVA EVOLUÇÃO! Nível ${newMax}: ${lvlData.name}! 🎉🦊`, 6500);
        return true;
      }
      return false;
    },

    equipLevel(level) {
      const target = Number(level);
      if (target < 1 || target > EVOLUTION_LEVELS.length || target > this.maxUnlockedLevel) return false;
      if (this.state === 'sleep') this.wakeUp();
      this.equippedLevel = target;
      this.renderSVG();
      this.renderQuickMenu();
      this.updateHUD();
      this.saveState();
      this.pet(false);
      this.els.quickMenu.classList.remove('open');
      this.say(`Forma equipada: ${this.getLevelData(target).name}! ✨`, 3500);
      return true;
    },

    updateHUD() {
      const totalMins = Math.floor(this.totalSeconds / 60);
      const hrs = Math.floor(totalMins / 60);
      const minsOnly = totalMins % 60;
      const nextLvl = EVOLUTION_LEVELS.find(l => l.level === this.maxUnlockedLevel + 1);
      let percent = 100;
      if (nextLvl) {
        const prevReq = this.getLevelData(this.maxUnlockedLevel).requiredMinutes;
        percent = Math.min(100, Math.floor(((totalMins - prevReq) / (nextLvl.requiredMinutes - prevReq)) * 100));
      }
      if (this.els.hudLevel) this.els.hudLevel.textContent = `Nv.${this.equippedLevel}`;
      if (this.els.hudProgress) this.els.hudProgress.style.width = `${percent}%`;
      if (this.els.hudTime) this.els.hudTime.textContent = hrs > 0 ? `${hrs}h${minsOnly}m` : `${totalMins}m`;
    },

    renderQuickMenu() {
      if (!this.els.quickMenuList) return;
      this.els.quickMenuList.innerHTML = EVOLUTION_LEVELS.map(lvl => {
        const unlocked = lvl.level <= this.maxUnlockedLevel;
        const active = lvl.level === this.equippedLevel;
        if (!unlocked) {
          return `<div style="display:flex;justify-content:space-between;padding:6px 8px;border-radius:10px;font-size:11px;opacity:0.5;background:#f8fafc;"><span>🔒 Nv.${lvl.level} ${lvl.name}</span><span>${lvl.timeLabel}</span></div>`;
        }
        return `<button type="button" onclick="FoxMascot.equipLevel(${lvl.level})" style="width:100%;display:flex;justify-content:space-between;align-items:center;padding:6px 8px;border-radius:10px;font-size:12px;border:none;cursor:pointer;background:${active ? '#f97316' : 'transparent'};color:${active ? '#fff' : 'inherit'};font-weight:${active ? '700' : '500'};"><span>🦊 Nv.${lvl.level} ${lvl.name}</span><span>${active ? '✓' : 'Equipar'}</span></button>`;
      }).join('');
    },

    bindEvents() {
      this.els.btn.addEventListener('click', () => (this.state === 'sleep' ? this.wakeUp() : this.pet(true)));
      this.els.btn.addEventListener('contextmenu', (e) => { e.preventDefault(); this.els.quickMenu.classList.toggle('open'); });
      if (this.els.gearBtn) this.els.gearBtn.addEventListener('click', (e) => { e.stopPropagation(); this.els.quickMenu.classList.toggle('open'); });
      if (this.els.closeMenuBtn) this.els.closeMenuBtn.addEventListener('click', () => this.els.quickMenu.classList.remove('open'));
      document.addEventListener('click', (e) => { if (!this.els.root.contains(e.target)) this.els.quickMenu.classList.remove('open'); });
      this.els.bubble.addEventListener('click', () => this.els.bubble.classList.remove('visible'));
      window.addEventListener('mousemove', (e) => this.trackEyes(e.clientX, e.clientY), { passive: true });
    },

    trackEyes(clientX, clientY) {
      if (this.state === 'sleep' || !this.els.pupilL) return;
      const rect = this.els.btn.getBoundingClientRect();
      const dx = clientX - (rect.left + rect.width / 2);
      const dy = clientY - (rect.top + rect.height / 2);
      const angle = Math.atan2(dy, dx);
      const dist = Math.min(Math.hypot(dx, dy) / 65, 2.3);
      const ox = (Math.cos(angle) * dist).toFixed(2);
      const oy = (Math.sin(angle) * dist).toFixed(2);
      this.els.pupilL.setAttribute('transform', `translate(${ox}, ${oy})`);
      this.els.pupilR.setAttribute('transform', `translate(${ox}, ${oy})`);
    },

    setExpression(expr) {
      if (!this.els.eyesOpen) return;
      this.els.eyesOpen.style.display = expr === 'open' ? 'block' : 'none';
      this.els.eyesHappy.style.display = expr === 'happy' ? 'block' : 'none';
      this.els.eyesClosed.style.display = expr === 'closed' ? 'block' : 'none';
      this.els.mouthNormal.style.display = expr === 'happy' ? 'none' : 'block';
      this.els.mouthHappy.style.display = expr === 'happy' ? 'block' : 'none';
    },

    pet(withQuote = true) {
      clearInterval(this.zzzInterval);
      this.state = 'happy';
      this.els.root.classList.remove('fabula-state-sleep', 'fabula-state-happy');
      void this.els.root.offsetWidth;
      this.els.root.classList.add('fabula-state-happy');
      this.setExpression('happy');
      this.spawnParticles(['💖', '✨', '🦊'], 5);
      if (withQuote) {
        const quotes = this.getLevelData(this.equippedLevel).quotes;
        this.say(quotes[Math.floor(Math.random() * quotes.length)], 4200);
      }
      this.resetInactivity();
      clearTimeout(this.happyResetTimer);
      this.happyResetTimer = setTimeout(() => {
        if (this.state === 'happy') {
          this.state = 'idle';
          this.els.root.classList.remove('fabula-state-happy');
          this.setExpression('open');
        }
      }, 2200);
    },

    say(text, duration = 4500) {
      this.els.bubble.textContent = text;
      this.els.bubble.classList.add('visible');
      clearTimeout(this.bubbleTimer);
      if (duration > 0) this.bubbleTimer = setTimeout(() => this.els.bubble.classList.remove('visible'), duration);
    },

    sleep() {
      if (this.state === 'sleep') return;
      this.state = 'sleep';
      this.els.root.classList.add('fabula-state-sleep');
      this.setExpression('closed');
      this.els.bubble.classList.remove('visible');
      this.zzzInterval = setInterval(() => {
        if (this.state === 'sleep') this.spawnParticle('Zzz', 58 + Math.random() * 16, 14, '#818CF8', '13px');
      }, 2000);
    },

    wakeUp() {
      clearInterval(this.zzzInterval);
      this.state = 'idle';
      this.els.root.classList.remove('fabula-state-sleep', 'fabula-state-happy');
      this.setExpression('open');
      this.say('Acordei! Vamos ler mais um pouquinho? ☀️🦊', 3500);
      this.resetInactivity();
    },

    resetInactivity() {
      clearTimeout(this.sleepTimer);
      this.sleepTimer = setTimeout(() => this.sleep(), this.inactivityDelay);
    },

    startBlink() {
      const loop = () => {
        setTimeout(() => {
          if (this.state === 'idle') {
            this.setExpression('closed');
            setTimeout(() => { if (this.state === 'idle') this.setExpression('open'); }, 140);
          }
          loop();
        }, 2800 + Math.random() * 3200);
      };
      loop();
    },

    startEarTwitch() {
      const loop = () => {
        setTimeout(() => {
          if (this.state === 'idle' && this.els.earL) {
            const target = Math.random() > 0.5 ? this.els.earL : this.els.earR;
            const cls = target === this.els.earL ? 'fabula-ear-twitch-l' : 'fabula-ear-twitch-r';
            target.classList.remove(cls);
            void target.offsetWidth;
            target.classList.add(cls);
          }
          loop();
        }, 3600 + Math.random() * 4200);
      };
      loop();
    },

    spawnParticles(symbols, count = 4) {
      for (let i = 0; i < count; i++) {
        setTimeout(() => {
          this.spawnParticle(symbols[i % symbols.length], 24 + Math.random() * 76, 14 + Math.random() * 34, '#F97316', '16px');
        }, i * 100);
      }
    },

    spawnParticle(text, x, y, color, fontSize) {
      const el = document.createElement('span');
      el.className = 'fabula-particle';
      el.textContent = text;
      el.style.left = `${x}px`;
      el.style.top = `${y}px`;
      el.style.color = color;
      el.style.fontSize = fontSize;
      this.els.particles.appendChild(el);
      setTimeout(() => el.remove(), 1450);
    }
  };

  window.FoxMascot = FoxMascot;
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => FoxMascot.init());
  } else {
    FoxMascot.init();
  }
})();