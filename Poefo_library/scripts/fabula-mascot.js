/**
 * ============================================================================
 * Poefo Library — WIDGET MASCOTE MULTI-PET EVOLUTIVO & ARRASTÁVEL
 * Arquivo JavaScript Único e Autocontido (Raposa, Cachorro, Coruja e Gato)
 * ============================================================================
 */
(function () {
  if (window.PoefoMascot) return;

  const STORAGE_KEY = 'poefo_pets_progress_v3';

  // 1. CATÁLOGO DE ESPÉCIES E EVOLUÇÕES (4 PETS × 8 NÍVEIS)
  const PET_SPECIES = {
    fox: {
      id: 'fox',
      name: 'Raposa',
      petName: 'Fabula',
      emoji: '🦊',
      accent: '#f97316',
      tagline: 'Astuta, curiosa e apaixonada por grandes aventuras literárias.',
      levels: [
        { level: 1, name: 'Filhote Curioso', requiredMinutes: 0, timeLabel: '0 min', unlockPerk: 'Broto da Sabedoria', quotes: ['Cada grande jornada começa na primeira página! 🌱🦊', 'O que vamos ler hoje na Poefo? 📖✨', 'Arraste-me para qualquer canto se eu atrapalhar! 🐾'] },
        { level: 2, name: 'Raposa Leitora', requiredMinutes: 15, timeLabel: '15 min', unlockPerk: 'Óculos + Cachecol Azul', quotes: ['Com esses óculos enxergo cada detalhe da história! 👓📘', 'Meu cachecol está quentinho para maratonar capítulos! 🧣'] },
        { level: 3, name: 'Exploradora', requiredMinutes: 45, timeLabel: '45 min', unlockPerk: 'Boina Verde + Lupa', quotes: ['Achei uma pista incrível neste parágrafo! 🔍🌿', 'Minha mochila está cheia de novas histórias! 🎒🦊'] },
        { level: 4, name: 'Guardiã dos Tomos', requiredMinutes: 120, timeLabel: '2 horas', unlockPerk: 'Chapéu Arcano + Grimório', quotes: ['O conhecimento é a verdadeira magia! 🧙‍♂️📖', 'Anotei suas melhores citações no grimório! 🔮'] },
        { level: 5, name: 'Alquimista', requiredMinutes: 300, timeLabel: '5 horas', unlockPerk: 'Monóculo + Tinta Estelar', quotes: ['Misturando palavras com tinta estelar! 🧪✒️', 'Detectei uma obra-prima com meu monóculo! 🧐✨'] },
        { level: 6, name: 'Raposa Estelar', requiredMinutes: 720, timeLabel: '12 horas', unlockPerk: 'Pelagem Cósmica + Joia Lunar', quotes: ['As histórias nos levam além das estrelas! 🌌🦊', 'Cada livro acende uma nova constelação! 🌠'] },
        { level: 7, name: 'Sábia da Aurora', requiredMinutes: 1500, timeLabel: '25 horas', unlockPerk: 'Coroa de Cristais + Lanterna', quotes: ['A luz da aurora guia os leitores dedicados! 🏮💎', 'Os cristais ressoam com sua leitura! 🌈🦊'] },
        { level: 8, name: 'Kitsune Suprema', requiredMinutes: 3000, timeLabel: '50 horas', unlockPerk: '5 Caudas + Auréola Solar', quotes: ['Alcançamos a sabedoria suprema! 👑🦊✨', 'Minhas cinco caudas celebram suas 50h de leitura! 🔥🌟'] }
      ]
    },
    dog: {
      id: 'dog',
      name: 'Cachorro',
      petName: 'Toby',
      emoji: '🐶',
      accent: '#d97706',
      tagline: 'Companheiro fiel que nunca sai do seu lado durante a leitura.',
      levels: [
        { level: 1, name: 'Filhote Fiel', requiredMinutes: 0, timeLabel: '0 min', unlockPerk: 'Orelhinhas Caídas + Ossinho', quotes: ['Au! Estou pronto para acompanhar sua leitura! 🐶📖', 'Pode me arrastar para o cantinho da tela! 🐾✨'] },
        { level: 2, name: 'Cãozinho Leitor', requiredMinutes: 15, timeLabel: '15 min', unlockPerk: 'Óculos + Coleira Azul', quotes: ['Abanando o rabo a cada página virada! 👓🐕', '15 minutos de leitura juntos! Woof! 📘'] },
        { level: 3, name: 'Farejador de Histórias', requiredMinutes: 45, timeLabel: '45 min', unlockPerk: 'Chapéu Explorador + Lupa', quotes: ['Farejei um plot twist vindo por aí! 🔍🐶', 'Nenhuma história escapa do meu faro! 🧭'] },
        { level: 4, name: 'Guardião da Biblioteca', requiredMinutes: 120, timeLabel: '2 horas', unlockPerk: 'Capa Azul + Grimório', quotes: ['Protegendo seus livros favoritos com lealdade! 🛡️📚', '2 horas seguidas! Você é meu melhor amigo! 🐶💙'] },
        { level: 5, name: 'Alquimista Caramelo', requiredMinutes: 300, timeLabel: '5 horas', unlockPerk: 'Pelagem Mística + Poção', quotes: ['Transformando horas de leitura em pura sabedoria! 🧪🐕', 'Um petisco literário delicioso! ✨'] },
        { level: 6, name: 'Cão Astral', requiredMinutes: 720, timeLabel: '12 horas', unlockPerk: 'Pelagem Cósmica + Estrela', quotes: ['Uivando para as constelações literárias! 🌌🐺', '12 horas viajando pelo universo dos livros! 🌠'] },
        { level: 7, name: 'Lobo da Aurora', requiredMinutes: 1500, timeLabel: '25 horas', unlockPerk: 'Cristais Polares + Lanterna', quotes: ['Guio seus passos até nas leituras mais longas! 🏮❄️', '25 horas de pura parceria! 🌈🐶'] },
        { level: 8, name: 'Fenrir Celestial', requiredMinutes: 3000, timeLabel: '50 horas', unlockPerk: 'Auréola Dourada + Chamas', quotes: ['O guardião lendário da Poefo Library! 👑🐕✨', '50 horas! Nossa amizade é eterna! 🌟🔥'] }
      ]
    },
    owl: {
      id: 'owl',
      name: 'Coruja',
      petName: 'Athena',
      emoji: '🦉',
      accent: '#7c3aed',
      tagline: 'Sábia observadora noturna, símbolo máximo da sabedoria e dos livros.',
      levels: [
        { level: 1, name: 'Corujinha Curiosa', requiredMinutes: 0, timeLabel: '0 min', unlockPerk: 'Plumas Macias + Ramo', quotes: ['Hoo-hoo! Vamos desvendar novos conhecimentos? 🦉🌱', 'Estou de olhos bem abertos na sua leitura! 📖✨'] },
        { level: 2, name: 'Coruja Estudiosa', requiredMinutes: 15, timeLabel: '15 min', unlockPerk: 'Óculos Redondos + Cachecol', quotes: ['Meus óculos deixam cada palavra cristalina! 👓🦉', 'Hoo! Excelente ritmo de leitura! 📘'] },
        { level: 3, name: 'Vigia das Histórias', requiredMinutes: 45, timeLabel: '45 min', unlockPerk: 'Boina Verde + Lupa', quotes: ['Do alto, vejo todas as conexões da trama! 🔍🌿', '45 minutos voando entre capítulos! 🦉🧭'] },
        { level: 4, name: 'Arquimaga dos Livros', requiredMinutes: 120, timeLabel: '2 horas', unlockPerk: 'Chapéu Estrelado + Grimório', quotes: ['Os segredos antigos se revelam para quem lê! 🧙‍♀️📖', '2 horas de sabedoria acumulada! 🔮'] },
        { level: 5, name: 'Coruja Alquimista', requiredMinutes: 300, timeLabel: '5 horas', unlockPerk: 'Plumas Violeta + Pena Dourada', quotes: ['Escrevendo novas descobertas com pena estelar! ✒️🧪', '5 horas de puro foco intelectual! 💜'] },
        { level: 6, name: 'Coruja Cósmica', requiredMinutes: 720, timeLabel: '12 horas', unlockPerk: 'Asas Estelares + Lua', quotes: ['Voando pelas galáxias da imaginação! 🌌🦉', '12 horas iluminando a mente! 🌠'] },
        { level: 7, name: 'Oráculo da Aurora', requiredMinutes: 1500, timeLabel: '25 horas', unlockPerk: 'Cristais + Lanterna Etérea', quotes: ['Minha lanterna guia seu caminho pelo saber! 🏮💎', '25 horas de maestria literária! 🌈🦉'] },
        { level: 8, name: 'Fênix da Sabedoria', requiredMinutes: 3000, timeLabel: '50 horas', unlockPerk: 'Asas Douradas + Coroa Solar', quotes: ['Renascida na luz do conhecimento supremo! 👑🦉🔥', '50 horas! Você alcançou o topo da Poefo! ✨🌟'] }
      ]
    },
    cat: {
      id: 'cat',
      name: 'Gato',
      petName: 'Lumi',
      emoji: '🐱',
      accent: '#ec4899',
      tagline: 'Elegante, misterioso e apaixonado por tardes tranquilas de leitura.',
      levels: [
        { level: 1, name: 'Gatinho Curioso', requiredMinutes: 0, timeLabel: '0 min', unlockPerk: 'Bigodinhos + Folhinha', quotes: ['Miau! Que livro confortável vamos ler agora? 🐱🌱', 'Posso ficar no cantinho que você preferir! 🐾✨'] },
        { level: 2, name: 'Gato de Biblioteca', requiredMinutes: 15, timeLabel: '15 min', unlockPerk: 'Óculos + Laço Azul', quotes: ['Ronronando enquanto você lê... purrrr~ 👓📘', '15 minutos de pura elegância literária! 🎀'] },
        { level: 3, name: 'Caçador de Enredos', requiredMinutes: 45, timeLabel: '45 min', unlockPerk: 'Boina + Lupa Investigativa', quotes: ['Nenhum segredo escapa dos meus olhos felinos! 🔍🐱', '45 minutos explorando cada linha! 🧭'] },
        { level: 4, name: 'Gato Feiticeiro', requiredMinutes: 120, timeLabel: '2 horas', unlockPerk: 'Chapéu Místico + Grimório', quotes: ['Conjurando boas histórias com um toque de pata! 🧙‍♂️📖', '2 horas de leitura encantada! 🔮'] },
        { level: 5, name: 'Alquimista Felino', requiredMinutes: 300, timeLabel: '5 horas', unlockPerk: 'Monóculo + Elixir Estelar', quotes: ['Poção perfeita: um bom livro e café quente! 🧪🐱', '5 horas de pura magia das palavras! 💜'] },
        { level: 6, name: 'Gato Nebulosa', requiredMinutes: 720, timeLabel: '12 horas', unlockPerk: 'Pelagem Galáctica + Lua', quotes: ['Meus olhos refletem todo o universo literário! 🌌🐱', '12 horas entre estrelas e páginas! 🌠'] },
        { level: 7, name: 'Espírito da Aurora', requiredMinutes: 1500, timeLabel: '25 horas', unlockPerk: 'Cristais + Lanterna Mística', quotes: ['Caminhando sobre as luzes da aurora com você! 🏮💎', '25 horas de sintonia perfeita! 🌈🐱'] },
        { level: 8, name: 'Bastet Suprema', requiredMinutes: 3000, timeLabel: '50 horas', unlockPerk: 'Coroa Real + Auréola Solar', quotes: ['A realeza suprema dos leitores da Poefo! 👑🐱✨', '50 horas! Curvo-me à sua dedicação! 🌟🔥'] }
      ]
    }
  };

  // 2. ESTILOS COMPACTOS + SUPORTE A DRAG & DROP
  const styleEl = document.createElement('style');
  styleEl.textContent = `
    #fabula-widget-root {
      position: fixed;
      bottom: 20px;
      right: 20px;
      z-index: 9999;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, sans-serif;
      user-select: none;
      touch-action: none;
      -webkit-tap-highlight-color: transparent;
    }

    #fabula-widget-root.dragging {
      cursor: grabbing !important;
      transition: none !important;
    }

    #fabula-widget-root.dragging .fabula-avatar-btn {
      cursor: grabbing !important;
      transform: scale(1.08);
    }

    /* Modo minimizado (Casinha compacta) */
    #fabula-widget-root.minimized .fabula-expanded-view {
      display: none !important;
    }
    #fabula-widget-root:not(.minimized) .fabula-house-dock {
      display: none !important;
    }

    .fabula-house-dock {
      width: 48px;
      height: 48px;
      border-radius: 50%;
      background: linear-gradient(135deg, #fff7ed, #ffedd5);
      border: 2px solid #fb923c;
      box-shadow: 0 8px 20px rgba(15, 23, 42, 0.18);
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 22px;
      cursor: grab;
      transition: transform 0.2s ease, box-shadow 0.2s ease;
      position: relative;
    }

    .fabula-house-dock:hover {
      transform: scale(1.1);
      box-shadow: 0 10px 24px rgba(249, 115, 22, 0.3);
    }

    .fabula-house-badge {
      position: absolute;
      bottom: -3px;
      right: -3px;
      font-size: 13px;
      background: #ffffff;
      border-radius: 50%;
      padding: 1px;
      box-shadow: 0 2px 4px rgba(0,0,0,0.15);
    }

    .fabula-expanded-view {
      display: flex;
      flex-direction: column;
      align-items: center;
      position: relative;
    }

    #fabula-widget-root .fabula-speech-bubble {
      position: relative;
      background: #ffffff;
      color: #0f172a;
      border: 1px solid #e2e8f0;
      border-radius: 14px;
      padding: 8px 12px;
      margin-bottom: 6px;
      max-width: 220px;
      font-size: 12px;
      line-height: 1.4;
      font-weight: 500;
      box-shadow: 0 10px 24px -6px rgba(15, 23, 42, 0.16);
      opacity: 0;
      transform: translateY(8px) scale(0.94);
      pointer-events: none;
      transition: opacity 0.25s ease, transform 0.25s ease;
    }

    #fabula-widget-root .fabula-speech-bubble.visible {
      opacity: 1;
      transform: translateY(0) scale(1);
      pointer-events: auto;
    }

    #fabula-widget-root .fabula-quick-menu {
      position: absolute;
      bottom: 112px;
      right: 0;
      width: 245px;
      background: #ffffff;
      color: #0f172a;
      border: 1px solid #e2e8f0;
      border-radius: 16px;
      padding: 10px;
      box-shadow: 0 18px 36px -8px rgba(15, 23, 42, 0.24);
      opacity: 0;
      transform: translateY(8px) scale(0.96);
      pointer-events: none;
      transition: all 0.2s ease;
      z-index: 10001;
    }

    #fabula-widget-root .fabula-quick-menu.open {
      opacity: 1;
      transform: translateY(0) scale(1);
      pointer-events: auto;
    }

    #fabula-widget-root .fabula-avatar-container {
      position: relative;
      width: 76px;
      height: 76px;
    }

    #fabula-widget-root .fabula-minimize-btn {
      position: absolute;
      top: -4px;
      left: -6px;
      width: 22px;
      height: 22px;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      border-radius: 50%;
      display: flex;
      align-items: center;
      justify-content: center;
      cursor: pointer;
      font-size: 11px;
      box-shadow: 0 2px 6px rgba(15, 23, 42, 0.12);
      z-index: 10;
      transition: transform 0.2s ease, background 0.2s ease;
    }

    #fabula-widget-root .fabula-minimize-btn:hover {
      background: #ffedd5;
      transform: scale(1.12);
    }

    #fabula-widget-root .fabula-avatar-btn {
      position: relative;
      width: 76px;
      height: 76px;
      cursor: grab;
      border: none;
      background: transparent;
      padding: 0;
      outline: none;
      transition: transform 0.2s ease;
    }

    #fabula-widget-root .fabula-avatar-btn:hover { transform: scale(1.05); }

    #fabula-widget-root .fabula-mini-hud {
      margin-top: 2px;
      background: rgba(255, 255, 255, 0.94);
      backdrop-filter: blur(8px);
      border: 1px solid #e2e8f0;
      border-radius: 9999px;
      padding: 3px 6px 3px 8px;
      display: flex;
      align-items: center;
      gap: 5px;
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.1);
      font-size: 10px;
      font-weight: 600;
      color: #334155;
      cursor: grab;
    }

    #fabula-widget-root .fabula-hud-gear-btn {
      width: 18px;
      height: 18px;
      border-radius: 9999px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      background: #f1f5f9;
      color: #475569;
      border: none;
      cursor: pointer;
      font-size: 10px;
      transition: background 0.2s ease, transform 0.2s ease;
    }

    #fabula-widget-root .fabula-hud-gear-btn:hover { background: #fed7aa; color: #c2410c; transform: rotate(30deg); }

    #fabula-widget-root .fabula-particles-layer {
      position: absolute;
      inset: -18px;
      pointer-events: none;
      overflow: visible;
    }

    #fabula-widget-root .fabula-particle {
      position: absolute;
      font-weight: 700;
      pointer-events: none;
      animation: fabulaFloatUp 1.35s cubic-bezier(0.22, 1, 0.36, 1) forwards;
    }

    @keyframes fabulaFloatUp {
      0% { opacity: 0; transform: translateY(8px) scale(0.5); }
      25% { opacity: 1; transform: translateY(-4px) scale(1.1); }
      100% { opacity: 0; transform: translateY(-38px) scale(0.85); }
    }

    .fabula-body-anim { transform-origin: 60px 96px; animation: fabulaBreathe 3.2s ease-in-out infinite; }
    .fabula-head-anim { transform-origin: 60px 66px; animation: fabulaHeadIdle 3.2s ease-in-out infinite; }
    @keyframes fabulaBreathe { 0%, 100% { transform: scaleY(1); } 50% { transform: scaleY(1.03); } }
    @keyframes fabulaHeadIdle { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-1.8px); } }

    .fabula-tail-anim { transform-origin: 80px 88px; animation: fabulaTailWag 2.4s ease-in-out infinite; }
    .fabula-tail-alt-anim { transform-origin: 40px 88px; animation: fabulaTailWagAlt 2.6s ease-in-out infinite; }
    .fabula-tail-mid-anim { transform-origin: 60px 86px; animation: fabulaTailWag 2.9s ease-in-out -0.8s infinite; }
    @keyframes fabulaTailWag { 0%, 100% { transform: rotate(0deg); } 25% { transform: rotate(8deg); } 75% { transform: rotate(-6deg); } }
    @keyframes fabulaTailWagAlt { 0%, 100% { transform: rotate(0deg); } 25% { transform: rotate(-8deg); } 75% { transform: rotate(6deg); } }

    .fabula-float-item { animation: fabulaGentleFloat 2.8s ease-in-out infinite; }
    @keyframes fabulaGentleFloat { 0%, 100% { transform: translateY(0px); } 50% { transform: translateY(-4px); } }

    .fabula-orbit-spin { transform-origin: 60px 62px; animation: fabulaSlowSpin 18s linear infinite; }
    @keyframes fabulaSlowSpin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }

    .fabula-pulse-glow { animation: fabulaGlowPulse 2.4s ease-in-out infinite; }
    @keyframes fabulaGlowPulse { 0%, 100% { opacity: 0.55; transform: scale(1); } 50% { opacity: 1; transform: scale(1.08); } }

    .fabula-state-happy .fabula-whole-anim { animation: fabulaJumpHappy 0.55s cubic-bezier(0.34, 1.56, 0.64, 1); }
    @keyframes fabulaJumpHappy {
      0% { transform: translateY(0) scale(1, 1); }
      30% { transform: translateY(4px) scale(1.07, 0.93); }
      60% { transform: translateY(-10px) scale(0.95, 1.05); }
      100% { transform: translateY(0) scale(1, 1); }
    }

    .fabula-state-sleep .fabula-head-anim { animation: fabulaHeadSleep 4s ease-in-out infinite; }
    @keyframes fabulaHeadSleep { 0%, 100% { transform: translateY(3px) rotate(-3deg); } 50% { transform: translateY(5px) rotate(-5deg); } }
  `;
  document.head.appendChild(styleEl);

  // 3. DEFINIÇÕES SVG COMPARTILHADAS
  const svgDefsHTML = `
    <svg width="0" height="0" style="position:absolute; pointer-events:none;" aria-hidden="true">
      <defs>
        <filter id="fabula-drop-shadow" x="-20%" y="-15%" width="140%" height="145%">
          <feDropShadow dx="0" dy="4" stdDeviation="3" flood-color="#0f172a" flood-opacity="0.18" />
        </filter>
        <linearGradient id="fabula-fur-orange" x1="30" y1="20" x2="90" y2="105" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FF9248" /><stop offset="60%" stop-color="#F96815" /><stop offset="100%" stop-color="#D9480F" />
        </linearGradient>
        <linearGradient id="fabula-fur-cream" x1="60" y1="50" x2="60" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFFDF9" /><stop offset="100%" stop-color="#FDE8D0" />
        </linearGradient>
        <linearGradient id="fabula-fur-dog" x1="30" y1="20" x2="90" y2="105" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FBBF24" /><stop offset="60%" stop-color="#D97706" /><stop offset="100%" stop-color="#92400E" />
        </linearGradient>
        <linearGradient id="fabula-fur-owl" x1="30" y1="20" x2="90" y2="105" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#A78BFA" /><stop offset="60%" stop-color="#7C3AED" /><stop offset="100%" stop-color="#4C1D95" />
        </linearGradient>
        <linearGradient id="fabula-fur-cat" x1="30" y1="20" x2="90" y2="105" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F472B6" /><stop offset="60%" stop-color="#DB2777" /><stop offset="100%" stop-color="#831843" />
        </linearGradient>
        <linearGradient id="fabula-fur-alchemist" x1="25" y1="15" x2="95" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#F59E0B" /><stop offset="52%" stop-color="#9333EA" /><stop offset="100%" stop-color="#581C87" />
        </linearGradient>
        <linearGradient id="fabula-fur-astral" x1="25" y1="15" x2="95" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#6366F1" /><stop offset="50%" stop-color="#4338CA" /><stop offset="100%" stop-color="#1E1B4B" />
        </linearGradient>
        <linearGradient id="fabula-fur-aurora" x1="22" y1="18" x2="98" y2="106" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#2DD4BF" /><stop offset="55%" stop-color="#0EA5E9" /><stop offset="100%" stop-color="#EC4899" />
        </linearGradient>
        <linearGradient id="fabula-fur-celestial" x1="30" y1="15" x2="90" y2="108" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FFFFFF" /><stop offset="65%" stop-color="#FEF9EC" /><stop offset="100%" stop-color="#FDE68A" />
        </linearGradient>
        <linearGradient id="fabula-gold-trim" x1="0" y1="0" x2="120" y2="120" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stop-color="#FDE047" /><stop offset="50%" stop-color="#F59E0B" /><stop offset="100%" stop-color="#D97706" />
        </linearGradient>
      </defs>
    </svg>
  `;

  // 4. CONSTRUTOR SVG MULTI-ESPÉCIE (Reutilizável no Widget e na Casa dos Pets)
  function buildPetSVG(species, level, size = 76) {
    let baseFur = 'url(#fabula-fur-orange)';
    if (species === 'dog') baseFur = 'url(#fabula-fur-dog)';
    if (species === 'owl') baseFur = 'url(#fabula-fur-owl)';
    if (species === 'cat') baseFur = 'url(#fabula-fur-cat)';

    let furMain = baseFur;
    let furLight = 'url(#fabula-fur-cream)';
    let earInner = '#3B2318';
    let pawColor = '#3B2318';
    let cheekColor = '#FF758F';

    if (level === 5) { furMain = 'url(#fabula-fur-alchemist)'; earInner = '#3B0764'; pawColor = '#4C1D95'; cheekColor = '#E879F9'; }
    else if (level === 6) { furMain = 'url(#fabula-fur-astral)'; earInner = '#1E1B4B'; pawColor = '#312E81'; cheekColor = '#A78BFA'; }
    else if (level === 7) { furMain = 'url(#fabula-fur-aurora)'; earInner = '#115E59'; pawColor = '#0F766E'; cheekColor = '#F472B6'; }
    else if (level === 8) { furMain = 'url(#fabula-fur-celestial)'; furLight = '#FFFFFF'; earInner = '#F59E0B'; pawColor = '#F59E0B'; cheekColor = '#FBBF24'; }

    const bodyStroke = level === 8 ? 'stroke="#F59E0B" stroke-width="1.2"' : '';

    // Acessórios de cabeça e flutuantes compartilhados por nível
    let headAcc = '';
    if (level === 1) headAcc = `<g class="fabula-float-item"><path d="M60 28 Q60 19 63 16" stroke="#16A34A" stroke-width="2.2" stroke-linecap="round" fill="none" /><path d="M62 18 C67 12, 74 14, 71 20 C68 23, 63 21, 62 18 Z" fill="#22C55E" /></g>`;
    else if (level === 2) headAcc = `<g stroke="#1E293B" stroke-width="2" fill="rgba(255,255,255,0.22)"><circle cx="44" cy="54" r="9.2" /><circle cx="76" cy="54" r="9.2" /><path d="M53.2 54 Q60 51.5 66.8 54" fill="none" /></g>`;
    else if (level === 3) headAcc = `<g transform="translate(2, -2)"><path d="M38 33 C38 22, 76 19, 82 30 C84 34, 68 36, 44 35 Z" fill="#15803D" stroke="#14532D" stroke-width="1.3" /><circle cx="48" cy="29" r="2.2" fill="#FBBF24" /></g>`;
    else if (level === 4) headAcc = `<g transform="translate(0, -3)"><ellipse cx="60" cy="31" rx="25" ry="5.5" fill="#172554" stroke="#FBBF24" stroke-width="1.2" /><path d="M44 30 L57 6 C59 3, 62 4, 64 7 L76 30 Z" fill="#1E3A8A" /></g>`;
    else if (level === 5) headAcc = `<g><circle cx="76" cy="54" r="9.4" stroke="#F59E0B" stroke-width="2.2" fill="rgba(253, 224, 71, 0.14)" /><path d="M85.4 55 Q91 63 87 74" stroke="#F59E0B" stroke-width="1.3" stroke-dasharray="2 2" fill="none" /></g>`;
    else if (level === 6) headAcc = `<path d="M60 35 L63.5 40.5 L60 46 L56.5 40.5 Z" fill="#FDE047" stroke="#F59E0B" stroke-width="1" />`;
    else if (level === 7) headAcc = `<g class="fabula-float-item"><path d="M60 15 L63.5 22 L60 27 L56.5 22 Z" fill="#2DD4BF" stroke="#FFFFFF" stroke-width="1" /></g>`;
    else if (level === 8) headAcc = `<path d="M44 30 L52 22 L60 29 L68 22 L76 30" stroke="url(#fabula-gold-trim)" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" fill="none" />`;

    let floatAcc = '';
    if (level === 3) floatAcc = `<g class="fabula-float-item" transform="translate(6, 52)"><circle cx="11" cy="11" r="7.5" fill="#E0F2FE" stroke="#F59E0B" stroke-width="2.4" /><path d="M16.5 16.5 L23 23" stroke="#78350F" stroke-width="3.2" stroke-linecap="round" /></g>`;
    else if (level === 4) floatAcc = `<g class="fabula-float-item" transform="translate(6, 56)"><path d="M2 10 L13 7 L13 21 L2 24 Z" fill="#FFFBEB" stroke="#1D4ED8" stroke-width="1.5" /><path d="M24 10 L13 7 L13 21 L24 24 Z" fill="#FEF3C7" stroke="#1D4ED8" stroke-width="1.5" /></g>`;
    else if (level === 5) floatAcc = `<g class="fabula-float-item" transform="translate(6, 52)"><rect x="6" y="11" width="12" height="13" rx="4" fill="#9333EA" stroke="#FDE047" stroke-width="1.4" /></g>`;
    else if (level >= 6) floatAcc = `<circle cx="60" cy="58" r="47" fill="none" stroke="${level === 8 ? '#F59E0B' : '#818CF8'}" stroke-width="1.3" stroke-dasharray="4 4" opacity="0.7" class="fabula-orbit-spin" />`;

    // Orelhas / Asas / Caudas específicas por espécie
    let earsSVG = '';
    let tailOrWingsSVG = '';
    let muzzleSVG = '';

    if (species === 'fox') {
      earsSVG = `
        <g id="fabula-ear-left"><path d="M43 44 L26 16 C25 14, 28 12, 30 13 L53 33 Z" fill="${furMain}" ${bodyStroke} /><path d="M42 40 L30 20 L49 34 Z" fill="${earInner}" /></g>
        <g id="fabula-ear-right"><path d="M77 44 L94 16 C95 14, 92 12, 90 13 L67 33 Z" fill="${furMain}" ${bodyStroke} /><path d="M78 40 L90 20 L71 34 Z" fill="${earInner}" /></g>`;
      tailOrWingsSVG = `
        <g class="fabula-tail-anim">
          <path d="M77 88 C98 86, 114 70, 108 51 C104 39, 89 41, 82 54 C76 65, 73 77, 77 88 Z" fill="${furMain}" ${bodyStroke} />
          <path d="M108 51 C105 42, 95 41, 89 47 C93 52, 92 57, 97 58 C101 59, 105 56, 108 51 Z" fill="${furLight}" />
        </g>`;
      muzzleSVG = `
        <path d="M28 59 C34 57, 44 59, 52 64 C56 66, 58 56, 60 56 C62 56, 64 66, 68 64 C76 59, 86 57, 92 59 C90 73, 76 80, 60 80 C44 80, 30 73, 28 59 Z" fill="${furLight}" />
        <ellipse cx="60" cy="63.5" rx="4" ry="2.8" fill="#231712" />`;
    } else if (species === 'dog') {
      // Orelhas caídas fofinhas
      earsSVG = `
        <g id="fabula-ear-left"><path d="M36 36 C22 36, 18 56, 25 65 C30 70, 36 60, 38 46 Z" fill="${earInner}" ${bodyStroke} /></g>
        <g id="fabula-ear-right"><path d="M84 36 C98 36, 102 56, 95 65 C90 70, 84 60, 82 46 Z" fill="${earInner}" ${bodyStroke} /></g>`;
      tailOrWingsSVG = `
        <g class="fabula-tail-anim">
          <path d="M78 88 C94 82, 104 68, 98 58 C93 52, 84 60, 77 78 Z" fill="${furMain}" ${bodyStroke} />
        </g>`;
      muzzleSVG = `
        <ellipse cx="60" cy="66" rx="16" ry="11" fill="${furLight}" />
        <ellipse cx="60" cy="62" rx="5.2" ry="3.6" fill="#231712" />`;
    } else if (species === 'owl') {
      // Penachos de orelha de coruja + Asas laterais + Bico
      earsSVG = `
        <g id="fabula-ear-left"><path d="M35 35 L25 22 L46 31 Z" fill="${furMain}" ${bodyStroke} /></g>
        <g id="fabula-ear-right"><path d="M85 35 L95 22 L74 31 Z" fill="${furMain}" ${bodyStroke} /></g>`;
      tailOrWingsSVG = `
        <g class="fabula-tail-alt-anim"><path d="M39 74 C24 76, 22 96, 36 102 C41 94, 41 82, 39 74 Z" fill="${earInner}" ${bodyStroke} /></g>
        <g class="fabula-tail-anim"><path d="M81 74 C96 76, 98 96, 84 102 C79 94, 79 82, 81 74 Z" fill="${earInner}" ${bodyStroke} /></g>`;
      muzzleSVG = `
        <circle cx="44" cy="54" r="11" fill="${furLight}" opacity="0.85" />
        <circle cx="76" cy="54" r="11" fill="${furLight}" opacity="0.85" />
        <path d="M55 61 L65 61 L60 69 Z" fill="#F59E0B" stroke="#B45309" stroke-width="1" />`;
    } else if (species === 'cat') {
      // Orelhas pontudas + Bigodes + Cauda fina enrolada
      earsSVG = `
        <g id="fabula-ear-left"><path d="M42 42 L28 17 L52 32 Z" fill="${furMain}" ${bodyStroke} /><path d="M41 38 L32 22 L48 32 Z" fill="#FBCFE8" /></g>
        <g id="fabula-ear-right"><path d="M78 42 L92 17 L68 32 Z" fill="${furMain}" ${bodyStroke} /><path d="M79 38 L88 22 L72 32 Z" fill="#FBCFE8" /></g>`;
      tailOrWingsSVG = `
        <g class="fabula-tail-anim">
          <path d="M78 92 C98 92, 108 74, 102 58 C98 48, 89 52, 93 60 C97 68, 90 82, 77 84 Z" fill="${furMain}" ${bodyStroke} />
        </g>`;
      muzzleSVG = `
        <ellipse cx="60" cy="65" rx="13" ry="9" fill="${furLight}" />
        <path d="M57 62 L63 62 L60 65.5 Z" fill="#FB7185" />
        <path d="M22 60 L35 62 M22 66 L35 65 M98 60 L85 62 M98 66 L85 65" stroke="#475569" stroke-width="1.4" stroke-linecap="round" />`;
    }

    return `
      <svg viewBox="0 0 120 120" width="${size}" height="${size}" fill="none" xmlns="http://www.w3.org/2000/svg" style="overflow: visible;">
        <ellipse cx="60" cy="112" rx="28" ry="5" fill="#0F172A" opacity="0.14" />
        <g class="fabula-whole-anim" filter="url(#fabula-drop-shadow)">
          ${tailOrWingsSVG}
          <g class="fabula-body-anim">
            <path d="M40 74 C36 86, 37 104, 47 107 L73 107 C83 104, 84 86, 80 74 Z" fill="${furMain}" ${bodyStroke} />
            <path d="M48 75 C46 86, 48 102, 60 104 C72 102, 74 86, 72 75 Z" fill="${furLight}" />
            <rect x="46" y="96" width="10" height="12" rx="5" fill="${pawColor}" />
            <rect x="64" y="96" width="10" height="12" rx="5" fill="${pawColor}" />
          </g>
          <g class="fabula-head-anim">
            ${earsSVG}
            <path d="M27 56 C27 37, 42 29, 60 29 C78 29, 93 37, 93 56 C93 71, 79 80, 60 80 C41 80, 27 71, 27 56 Z" fill="${furMain}" ${bodyStroke} />
            ${muzzleSVG}
            <ellipse class="fabula-cheek" cx="37" cy="64" rx="5" ry="2.8" fill="${cheekColor}" opacity="0.55" />
            <ellipse class="fabula-cheek" cx="83" cy="64" rx="5" ry="2.8" fill="${cheekColor}" opacity="0.55" />
            <g class="poefo-eyes-open">
              <circle cx="44" cy="54" r="5.8" fill="#231712" /><g class="poefo-pupil-l"><circle cx="45.8" cy="52.2" r="2.1" fill="#FFFFFF" /></g>
              <circle cx="76" cy="54" r="5.8" fill="#231712" /><g class="poefo-pupil-r"><circle cx="77.8" cy="52.2" r="2.1" fill="#FFFFFF" /></g>
            </g>
            <g class="poefo-eyes-happy" style="display: none;">
              <path d="M38 55 Q44 48 50 55" stroke="#231712" stroke-width="3" stroke-linecap="round" fill="none" />
              <path d="M70 55 Q76 48 82 55" stroke="#231712" stroke-width="3" stroke-linecap="round" fill="none" />
            </g>
            <g class="poefo-eyes-closed" style="display: none;">
              <path d="M38 54 Q44 59 50 54" stroke="#231712" stroke-width="2.6" stroke-linecap="round" fill="none" />
              <path d="M70 54 Q76 59 82 54" stroke="#231712" stroke-width="2.6" stroke-linecap="round" fill="none" />
            </g>
            <path d="M55.5 70 Q58 72.5 60 70 Q62 72.5 64.5 70" stroke="#231712" stroke-width="1.9" stroke-linecap="round" fill="none" />
            ${headAcc}
          </g>
          ${floatAcc}
        </g>
      </svg>
    `;
  }

  // 5. ESTRUTURA HTML DO WIDGET FLUTUANTE
  const widgetHTML = `
    <div id="fabula-widget-root" aria-live="polite">
      <!-- Ícone compacto quando minimizado (Casinha) -->
      <div id="fabula-house-dock" class="fabula-house-dock" title="Chamar pet da casinha (ou arraste)">
        🏠<span id="fabula-house-emoji" class="fabula-house-badge">🦊</span>
      </div>

      <!-- Visão Expandida Compacta -->
      <div class="fabula-expanded-view">
        <div id="fabula-quick-menu" class="fabula-quick-menu" role="menu">
          <div style="display:flex; align-items:center; justify-content:space-between; padding:4px 6px 8px 6px; border-bottom:1px solid #e2e8f0; margin-bottom:6px;">
            <span style="font-size:11px; font-weight:bold; color:#0f172a;">🐾 Seus Pets Poefo</span>
            <button type="button" id="fabula-close-menu" style="background:none; border:none; cursor:pointer; font-size:12px; color:#94a3b8;">✕</button>
          </div>
          <!-- Seletor Rápido de Espécie -->
          <div id="fabula-species-tabs" style="display:grid; grid-template-columns:repeat(4,1fr); gap:4px; margin-bottom:8px;"></div>
          <!-- Lista de Evoluções -->
          <div id="fabula-quick-menu-list" style="display:flex; flex-direction:column; gap:4px; max-height:170px; overflow-y:auto;"></div>
          <!-- Link para a Casa dos Pets -->
          <a href="casa-pets.html" style="display:block; text-align:center; margin-top:8px; padding:7px; border-radius:10px; background:#fff7ed; color:#ea580c; font-size:11px; font-weight:700; text-decoration:none; border:1px solid #fed7aa;">
            🏡 Abrir Casa dos Pets Poefo
          </a>
        </div>

        <div id="fabula-speech-bubble" class="fabula-speech-bubble">Olá! Vamos ler? ✨</div>

        <div class="fabula-avatar-container">
          <button id="fabula-minimize-btn" class="fabula-minimize-btn" type="button" title="Guardar na casinha">🏠</button>
          <button id="fabula-avatar-btn" class="fabula-avatar-btn" type="button" title="Clique para carinho • Arraste para mover">
            <div id="fabula-particles-layer" class="fabula-particles-layer"></div>
            <div id="fabula-svg-mount"></div>
          </button>
        </div>

        <div class="fabula-mini-hud" title="Arraste para mover pela tela">
          <span id="fabula-hud-level" style="color:#ea580c; font-weight:800;">Nv.1</span>
          <span id="fabula-hud-name" style="font-size:10px; color:#475569; max-width:78px; overflow:hidden; text-overflow:ellipsis; white-space:nowrap;">Fabula</span>
          <button type="button" id="fabula-gear-btn" class="fabula-hud-gear-btn" title="Trocar pet ou evolução">⚙️</button>
        </div>
      </div>
    </div>
  `;

  const container = document.createElement('div');
  container.innerHTML = svgDefsHTML + widgetHTML;
  document.body.appendChild(container);

  // 6. CONTROLADOR PRINCIPAL
  const PoefoMascot = {
    PET_SPECIES,
    buildPetSVG,
    state: 'idle',
    totalSeconds: 0,
    activeSpecies: 'fox',
    maxUnlockedLevel: 1,
    equippedLevel: 1,
    minimized: false,
    position: null, // { left, top }
    isDragging: false,
    hasMovedDuringDrag: false,
    bubbleTimer: null,
    sleepTimer: null,
    els: {},

    init() {
      this.loadState();
      this.els = {
        root: document.getElementById('fabula-widget-root'),
        houseDock: document.getElementById('fabula-house-dock'),
        houseEmoji: document.getElementById('fabula-house-emoji'),
        btn: document.getElementById('fabula-avatar-btn'),
        minimizeBtn: document.getElementById('fabula-minimize-btn'),
        svgMount: document.getElementById('fabula-svg-mount'),
        bubble: document.getElementById('fabula-speech-bubble'),
        particles: document.getElementById('fabula-particles-layer'),
        quickMenu: document.getElementById('fabula-quick-menu'),
        speciesTabs: document.getElementById('fabula-species-tabs'),
        quickMenuList: document.getElementById('fabula-quick-menu-list'),
        gearBtn: document.getElementById('fabula-gear-btn'),
        closeMenuBtn: document.getElementById('fabula-close-menu'),
        hudLevel: document.getElementById('fabula-hud-level'),
        hudName: document.getElementById('fabula-hud-name')
      };

      this.applySavedPosition();
      if (this.minimized) this.els.root.classList.add('minimized');

      this.renderSVG();
      this.renderQuickMenu();
      this.updateHUD();
      this.bindDragAndDrop();
      this.bindEvents();
      this.startClock();
      this.startBlink();
      this.resetInactivity();

      // Sincroniza caso o usuário altere algo na aba da Casa dos Pets
      window.addEventListener('storage', (e) => {
        if (e.key === STORAGE_KEY) {
          this.loadState();
          this.renderSVG();
          this.renderQuickMenu();
          this.updateHUD();
        }
      });

      if (!this.minimized) {
        setTimeout(() => {
          const sp = this.getSpeciesData();
          this.say(`Oi! Sou ${sp.petName} (${sp.name}). Arraste-me para onde quiser! ${sp.emoji}`, 4500);
        }, 600);
      }
    },

    loadState() {
      try {
        // Migra progresso antigo se existir
        const oldRaw = localStorage.getItem('fabula_fox_reading_progress_v2');
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) {
          const p = JSON.parse(raw);
          this.totalSeconds = Number(p.totalSeconds) || 0;
          this.activeSpecies = PET_SPECIES[p.activeSpecies] ? p.activeSpecies : 'fox';
          this.maxUnlockedLevel = this.calcUnlocked(this.totalSeconds);
          this.equippedLevel = Math.min(Number(p.equippedLevel) || 1, this.maxUnlockedLevel);
          this.minimized = Boolean(p.minimized);
          this.position = p.position || null;
        } else if (oldRaw) {
          const old = JSON.parse(oldRaw);
          this.totalSeconds = Number(old.totalSeconds) || 0;
          this.maxUnlockedLevel = this.calcUnlocked(this.totalSeconds);
          this.equippedLevel = Math.min(Number(old.equippedLevel) || 1, this.maxUnlockedLevel);
        }
      } catch (e) {}
    },

    saveState() {
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify({
          totalSeconds: this.totalSeconds,
          activeSpecies: this.activeSpecies,
          equippedLevel: this.equippedLevel,
          minimized: this.minimized,
          position: this.position
        }));
      } catch (e) {}
    },

    getSpeciesData(speciesId = this.activeSpecies) {
      return PET_SPECIES[speciesId] || PET_SPECIES.fox;
    },

    getLevelData(level = this.equippedLevel, speciesId = this.activeSpecies) {
      const levels = this.getSpeciesData(speciesId).levels;
      return levels.find(l => l.level === level) || levels[0];
    },

    calcUnlocked(seconds) {
      const mins = seconds / 60;
      let unlocked = 1;
      for (const l of PET_SPECIES.fox.levels) {
        if (mins >= l.requiredMinutes) unlocked = l.level;
      }
      return unlocked;
    },

    applySavedPosition() {
      if (!this.position) return;
      const maxLeft = Math.max(8, window.innerWidth - 95);
      const maxTop = Math.max(8, window.innerHeight - 110);
      const left = Math.min(Math.max(8, this.position.left), maxLeft);
      const top = Math.min(Math.max(8, this.position.top), maxTop);
      this.els.root.style.left = `${left}px`;
      this.els.root.style.top = `${top}px`;
      this.els.root.style.right = 'auto';
      this.els.root.style.bottom = 'auto';
    },

    // ARRASTAR E SOLTAR (MOUSE + TOUCH)
    bindDragAndDrop() {
      const root = this.els.root;
      let startX = 0, startY = 0, origLeft = 0, origTop = 0;

      const onStart = (clientX, clientY, target) => {
        if (target.closest('#fabula-quick-menu') || target.closest('button.fabula-minimize-btn') || target.closest('button.fabula-hud-gear-btn')) return;
        const rect = root.getBoundingClientRect();
        this.isDragging = true;
        this.hasMovedDuringDrag = false;
        startX = clientX;
        startY = clientY;
        origLeft = rect.left;
        origTop = rect.top;
        root.classList.add('dragging');
      };

      const onMove = (clientX, clientY) => {
        if (!this.isDragging) return;
        const dx = clientX - startX;
        const dy = clientY - startY;
        if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
          this.hasMovedDuringDrag = true;
        }
        if (!this.hasMovedDuringDrag) return;

        const rect = root.getBoundingClientRect();
        const maxLeft = window.innerWidth - rect.width - 6;
        const maxTop = window.innerHeight - rect.height - 6;
        const newLeft = Math.min(Math.max(6, origLeft + dx), Math.max(6, maxLeft));
        const newTop = Math.min(Math.max(6, origTop + dy), Math.max(6, maxTop));

        root.style.left = `${newLeft}px`;
        root.style.top = `${newTop}px`;
        root.style.right = 'auto';
        root.style.bottom = 'auto';
        this.position = { left: newLeft, top: newTop };
      };

      const onEnd = () => {
        if (!this.isDragging) return;
        this.isDragging = false;
        root.classList.remove('dragging');
        if (this.hasMovedDuringDrag) {
          this.saveState();
        }
      };

      root.addEventListener('mousedown', (e) => onStart(e.clientX, e.clientY, e.target));
      window.addEventListener('mousemove', (e) => onMove(e.clientX, e.clientY), { passive: true });
      window.addEventListener('mouseup', onEnd);

      root.addEventListener('touchstart', (e) => {
        if (e.touches.length === 1) onStart(e.touches[0].clientX, e.touches[0].clientY, e.target);
      }, { passive: true });
      window.addEventListener('touchmove', (e) => {
        if (this.isDragging && e.touches.length === 1) onMove(e.touches[0].clientX, e.touches[0].clientY);
      }, { passive: true });
      window.addEventListener('touchend', onEnd);
    },

    renderSVG() {
      this.els.svgMount.innerHTML = buildPetSVG(this.activeSpecies, this.equippedLevel, 76);
      this.els.eyesOpen = this.els.svgMount.querySelector('.poefo-eyes-open');
      this.els.eyesHappy = this.els.svgMount.querySelector('.poefo-eyes-happy');
      this.els.eyesClosed = this.els.svgMount.querySelector('.poefo-eyes-closed');
      this.els.pupilL = this.els.svgMount.querySelector('.poefo-pupil-l');
      this.els.pupilR = this.els.svgMount.querySelector('.poefo-pupil-r');
    },

    selectSpecies(speciesId) {
      if (!PET_SPECIES[speciesId]) return;
      this.activeSpecies = speciesId;
      this.renderSVG();
      this.renderQuickMenu();
      this.updateHUD();
      this.saveState();
      this.pet(true);
    },

    equipLevel(level) {
      const target = Number(level);
      if (target < 1 || target > 8 || target > this.maxUnlockedLevel) return false;
      this.equippedLevel = target;
      this.renderSVG();
      this.renderQuickMenu();
      this.updateHUD();
      this.saveState();
      this.pet(false);
      this.els.quickMenu.classList.remove('open');
      this.say(`Forma equipada: ${this.getLevelData(target).name}! ✨`, 3000);
      return true;
    },

    updateHUD() {
      const sp = this.getSpeciesData();
      if (this.els.hudLevel) this.els.hudLevel.textContent = `Nv.${this.equippedLevel}`;
      if (this.els.hudName) this.els.hudName.textContent = sp.petName;
      if (this.els.houseEmoji) this.els.houseEmoji.textContent = sp.emoji;
    },

    renderQuickMenu() {
      if (!this.els.quickMenuList) return;

      // Abas dos 4 pets
      this.els.speciesTabs.innerHTML = Object.values(PET_SPECIES).map(sp => {
        const active = sp.id === this.activeSpecies;
        return `<button type="button" onclick="PoefoMascot.selectSpecies('${sp.id}')" title="${sp.name} (${sp.petName})" style="padding:5px 2px; border-radius:8px; border:1px solid ${active ? sp.accent : '#e2e8f0'}; background:${active ? '#fff7ed' : '#f8fafc'}; cursor:pointer; font-size:15px;">${sp.emoji}</button>`;
      }).join('');

      const levels = this.getSpeciesData().levels;
      this.els.quickMenuList.innerHTML = levels.map(lvl => {
        const unlocked = lvl.level <= this.maxUnlockedLevel;
        const active = lvl.level === this.equippedLevel;
        if (!unlocked) {
          return `<div style="display:flex;justify-content:space-between;padding:5px 8px;border-radius:8px;font-size:11px;opacity:0.5;background:#f8fafc;"><span>🔒 Nv.${lvl.level} ${lvl.name}</span><span>${lvl.timeLabel}</span></div>`;
        }
        return `<button type="button" onclick="PoefoMascot.equipLevel(${lvl.level})" style="width:100%;display:flex;justify-content:space-between;align-items:center;padding:5px 8px;border-radius:8px;font-size:11px;border:none;cursor:pointer;background:${active ? '#f97316' : 'transparent'};color:${active ? '#fff' : '#0f172a'};font-weight:${active ? '700' : '500'};"><span>${this.getSpeciesData().emoji} Nv.${lvl.level} ${lvl.name}</span><span>${active ? '✓' : 'Equipar'}</span></button>`;
      }).join('');
    },

    bindEvents() {
      // Clique no pet (só dispara carinho se não foi arrastado)
      this.els.btn.addEventListener('click', () => {
        if (this.hasMovedDuringDrag) return;
        this.state === 'sleep' ? this.wakeUp() : this.pet(true);
      });

      // Minimizar para a casinha
      this.els.minimizeBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.minimized = true;
        this.els.quickMenu.classList.remove('open');
        this.els.root.classList.add('minimized');
        this.saveState();
      });

      // Restaurar da casinha
      this.els.houseDock.addEventListener('click', () => {
        if (this.hasMovedDuringDrag) return;
        this.minimized = false;
        this.els.root.classList.remove('minimized');
        this.saveState();
        this.pet(true);
      });

      this.els.gearBtn.addEventListener('click', (e) => {
        e.stopPropagation();
        this.els.quickMenu.classList.toggle('open');
      });

      this.els.closeMenuBtn.addEventListener('click', () => this.els.quickMenu.classList.remove('open'));
      document.addEventListener('click', (e) => { if (!this.els.root.contains(e.target)) this.els.quickMenu.classList.remove('open'); });
      this.els.bubble.addEventListener('click', () => this.els.bubble.classList.remove('visible'));
      window.addEventListener('mousemove', (e) => this.trackEyes(e.clientX, e.clientY), { passive: true });
    },

    startClock() {
      setInterval(() => {
        if (document.hidden) return;
        this.totalSeconds += 1;
        const newMax = this.calcUnlocked(this.totalSeconds);
        if (newMax > this.maxUnlockedLevel) {
          this.maxUnlockedLevel = newMax;
          this.equippedLevel = newMax;
          this.renderSVG();
          this.renderQuickMenu();
          this.updateHUD();
          this.saveState();
          this.say(`EVOLUIU! Nível ${newMax}: ${this.getLevelData(newMax).name}! 🎉`, 5500);
        } else if (this.totalSeconds % 15 === 0) {
          this.saveState();
        }
      }, 1000);
    },

    trackEyes(clientX, clientY) {
      if (this.state === 'sleep' || !this.els.pupilL || this.minimized) return;
      const rect = this.els.btn.getBoundingClientRect();
      const dx = clientX - (rect.left + rect.width / 2);
      const dy = clientY - (rect.top + rect.height / 2);
      const angle = Math.atan2(dy, dx);
      const dist = Math.min(Math.hypot(dx, dy) / 65, 2.2);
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
    },

    pet(withQuote = true) {
      this.state = 'happy';
      this.els.root.classList.remove('fabula-state-sleep', 'fabula-state-happy');
      void this.els.root.offsetWidth;
      this.els.root.classList.add('fabula-state-happy');
      this.setExpression('happy');
      this.spawnParticles(['💖', '✨', this.getSpeciesData().emoji], 4);
      if (withQuote) {
        const quotes = this.getLevelData().quotes;
        this.say(quotes[Math.floor(Math.random() * quotes.length)], 3800);
      }
      this.resetInactivity();
      clearTimeout(this.happyResetTimer);
      this.happyResetTimer = setTimeout(() => {
        if (this.state === 'happy') {
          this.state = 'idle';
          this.els.root.classList.remove('fabula-state-happy');
          this.setExpression('open');
        }
      }, 2000);
    },

    say(text, duration = 3800) {
      if (this.minimized) return;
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
    },

    wakeUp() {
      this.state = 'idle';
      this.els.root.classList.remove('fabula-state-sleep', 'fabula-state-happy');
      this.setExpression('open');
      this.say(`Acordei! Vamos ler mais um pouco? ☀️${this.getSpeciesData().emoji}`, 3000);
      this.resetInactivity();
    },

    resetInactivity() {
      clearTimeout(this.sleepTimer);
      this.sleepTimer = setTimeout(() => this.sleep(), 30000);
    },

    startBlink() {
      const loop = () => {
        setTimeout(() => {
          if (this.state === 'idle') {
            this.setExpression('closed');
            setTimeout(() => { if (this.state === 'idle') this.setExpression('open'); }, 140);
          }
          loop();
        }, 3000 + Math.random() * 3000);
      };
      loop();
    },

    spawnParticles(symbols, count = 4) {
      for (let i = 0; i < count; i++) {
        setTimeout(() => {
          const el = document.createElement('span');
          el.className = 'fabula-particle';
          el.textContent = symbols[i % symbols.length];
          el.style.left = `${14 + Math.random() * 52}px`;
          el.style.top = `${10 + Math.random() * 24}px`;
          el.style.fontSize = '14px';
          this.els.particles.appendChild(el);
          setTimeout(() => el.remove(), 1350);
        }, i * 100);
      }
    }
  };

  window.PoefoMascot = PoefoMascot;
  window.FoxMascot = PoefoMascot; // Retrocompatibilidade

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', () => PoefoMascot.init());
  } else {
    PoefoMascot.init();
  }
})();