// =========================================================
// SCRIPT.JS - LÓGICA DE JOGO, ÁUDIO E UI/UX IMERSIVA
// =========================================================

// --- Variáveis Globais ---
let score = 0;
const scoreDisplay = document.getElementById('score');

// --- Variáveis de Áudio (IDs do HTML) ---
const bgMusic = document.getElementById('background-music');
const clickSound = document.getElementById('click-sound');


// =========================================================
// FUNÇÕES DE ÁUDIO E UI/UX
// =========================================================

/**
 * Tenta iniciar a música de fundo.
 * Os navegadores modernos só permitem a reprodução automática
 * de mídia (como a música) após uma interação do usuário (clique/tecla).
 */
function startBackgroundMusic() {
    if (bgMusic && bgMusic.paused) {
        bgMusic.volume = 0.2; // Volume baixo
        bgMusic.play().catch(error => {
            console.warn("Música de fundo não pôde iniciar automaticamente. Clique na tela para começar.");
        });
        // Remove os listeners após o sucesso ou primeira tentativa
        document.removeEventListener('click', startBackgroundMusic);
        document.removeEventListener('keydown', startBackgroundMusic);
    }
}

/**
 * Toca o som de clique da interface para feedback do usuário.
 */
function playClickSound() {
    if (clickSound) {
        clickSound.currentTime = 0; // Garante que o som possa ser tocado repetidamente
        clickSound.volume = 0.5;
        clickSound.play().catch(error => {
            console.warn("Som de clique falhou ao tocar.");
        });
    }
}

/**
 * Atualiza a pontuação (EXP) e fornece feedback visual/sonoro.
 * @param {number} points - Pontos de EXP a serem adicionados.
 */
function updateScore(points) {
    score += points;
    scoreDisplay.textContent = score;

    // Feedback Visual de EXP (Animação de crescimento e brilho - "Power Up")
    scoreDisplay.style.transition = 'none'; // Desabilita transição CSS para o scale rápido
    scoreDisplay.style.transform = 'scale(1.3)';
    scoreDisplay.style.color = 'var(--color-accent-pink)'; 
    scoreDisplay.parentElement.style.boxShadow = '0 0 15px var(--color-accent-pink)';

    // Feedback Sonoro
    playClickSound(); 
    
    // Retorna ao normal após um pequeno delay
    setTimeout(() => { 
        scoreDisplay.style.transition = 'all 0.3s ease-out'; // Reabilita transição
        scoreDisplay.style.transform = 'scale(1)'; 
        // Cor do texto de EXP volta para o texto escuro no Light Mode
        scoreDisplay.style.color = 'var(--text-dark)'; 
        scoreDisplay.parentElement.style.boxShadow = '0 0 8px rgba(218, 112, 214, 0.3)';
    }, 200);
}


// =========================================================
// FUNÇÕES DE NAVEGAÇÃO (SIMULAÇÃO)
// =========================================================

/**
 * Simula o retorno ao menu principal (esconde o modal do jogo).
 */
function showMenu() {
    document.getElementById('game-area-quiz').classList.add('hidden');
    document.querySelector('.profile-page').style.filter = 'none';
    playClickSound(); // Som ao fechar o modal
}

/**
 * Simula a abertura de um jogo em tela cheia (overlay).
 * @param {string} gameType - Tipo de jogo a ser iniciado.
 */
function launchGame(gameType) {
    const gameOverlay = document.getElementById('game-area-quiz');
    gameOverlay.classList.remove('hidden');
    
    // Adiciona efeito de desfoque no fundo para imersão
    document.querySelector('.profile-page').style.filter = 'blur(4px)';
    
    console.log(`Jogo ${gameType} iniciado!`);
    updateScore(10); // Dá um pequeno EXP ao iniciar o desafio
}


// =========================================================
// INICIALIZAÇÃO E EVENT LISTENERS
// =========================================================

document.addEventListener('DOMContentLoaded', () => {
    scoreDisplay.textContent = score;

    // 1. Inicia a música APÓS A PRIMEIRA INTERAÇÃO do usuário
    document.addEventListener('click', startBackgroundMusic, { once: true });
    document.addEventListener('keydown', startBackgroundMusic, { once: true });


    // 2. Adiciona som de clique a todos os elementos de interação
    document.querySelectorAll('a, button, .game-card[data-game]').forEach(element => {
        // Ignora elementos com classes que já têm seu próprio som
        if (!element.classList.contains('game-card') && !element.classList.contains('close-modal-button')) {
            element.addEventListener('click', playClickSound);
        }
    });

    // 3. Lógica de navegação de cards de jogos
    document.querySelectorAll('.game-card[data-game]').forEach(card => {
        card.addEventListener('click', (e) => {
            e.preventDefault(); 
            const gameType = card.dataset.game;
            
            if (gameType === 'quiz') {
                 launchGame(gameType);
            } else {
                 console.log(`Clicou no jogo: ${gameType}.`);
                 updateScore(Math.floor(Math.random() * 5) + 5); 
            }
        });
    });

    // 4. Lógica do botão "ENTRAR NA ARENA"
    document.querySelector('.join-button').addEventListener('click', () => {
         updateScore(50);
     });
     
    // 5. Configuração do botão de fechar modal
    document.querySelector('.close-modal-button').addEventListener('click', showMenu);
});



  document.addEventListener('DOMContentLoaded', async () => {
            const scoreEl = document.getElementById('games-menu-score');
            const rankingEl = document.getElementById('games-menu-ranking');
            const medalEl = document.getElementById('games-menu-medal');
            const shareScoreButton = document.getElementById('share-score-btn');
            const challengeButton = document.getElementById('challenge-btn');
            const avatarEl = document.getElementById('games-user-avatar');

            const storedAvatar = sessionStorage.getItem('currentUserPic') || localStorage.getItem('currentUserPic');
            if (avatarEl && storedAvatar) avatarEl.src = storedAvatar;

            const userId = sessionStorage.getItem('currentUserId') || localStorage.getItem('currentUserId');
            if (avatarEl && userId && window.POEFO_FIREBASE_CONFIG?.apiKey && typeof firebase !== 'undefined') {
                try {
                    if (!firebase.apps.length) firebase.initializeApp(window.POEFO_FIREBASE_CONFIG);
                    const profileSnapshot = await firebase.database().ref(`usuarios/${userId}`).once('value');
                    const profile = profileSnapshot.val() || {};
                    const profilePhoto = profile.foto_perfil;
                    if (profilePhoto) {
                        avatarEl.src = profilePhoto;
                        sessionStorage.setItem('currentUserPic', profilePhoto);
                        localStorage.setItem('currentUserPic', profilePhoto);
                    }
                } catch (error) {
                    console.warn('Não foi possível carregar a foto do perfil nos Games:', error);
                }
            }

            let summary = null;
            try {
                summary = await loadUserProgressSummary();
            } catch (error) {
                console.warn('Falha ao carregar progresso do usuário:', error);
            }

            const progress = summary || await loadUserProgressFallback();
            const totalScore = progress?.totalScore || 0;
            const medal = getScoreMedal(totalScore);

            if (scoreEl) scoreEl.textContent = `${totalScore} pontos`;
            if (rankingEl) rankingEl.textContent = `Ranking: ${medal.label}`;
            if (medalEl) medalEl.textContent = `${medal.emoji} ${medal.label}`;
            const nextMedalScore = totalScore < 500 ? 500 : totalScore < 1500 ? 1500 : 3000;
            const previousMedalScore = totalScore < 500 ? 0 : totalScore < 1500 ? 500 : 1500;
            const progressPercent = Math.min(100, Math.round(((totalScore - previousMedalScore) / (nextMedalScore - previousMedalScore)) * 100));
            document.getElementById('games-score-progress')?.style.setProperty('width', `${Math.max(0, progressPercent)}%`);
            document.getElementById('games-score-level')?.replaceChildren(document.createTextNode(String(Math.floor(totalScore / 250) + 1)));
            document.getElementById('games-score-next')?.replaceChildren(document.createTextNode(totalScore >= 1500 ? 'Lenda' : `${nextMedalScore} pts`));

            shareScoreButton?.addEventListener('click', () => {
                const canvas = document.createElement('canvas');
                canvas.width = 1200;
                canvas.height = 1500;
                const context = canvas.getContext('2d');
                const userName = sessionStorage.getItem('currentUserName') || 'Leitor Poefo';
                const safeName = userName.length > 22 ? `${userName.slice(0, 22)}...` : userName;

                context.fillStyle = '#f6f0df';
                context.fillRect(0, 0, canvas.width, canvas.height);
                context.fillStyle = '#183642';
                context.fillRect(72, 72, 1056, 1356);
                context.strokeStyle = '#bef264';
                context.lineWidth = 3;
                context.strokeRect(102, 102, 996, 1296);
                context.beginPath();
                context.arc(1000, 150, 230, 0, Math.PI * 2);
                context.strokeStyle = 'rgba(254, 243, 199, 0.25)';
                context.stroke();
                context.fillStyle = '#bef264';
                context.font = '800 30px Arial';
                context.letterSpacing = '5px';
                context.fillText('POEFO  /  ARENA LITERARIA', 150, 190);
                context.fillStyle = '#fef3c7';
                context.font = '700 92px Georgia';
                context.fillText('Meu score', 150, 390);
                context.fillText('entrou no jogo.', 150, 490);
                context.fillStyle = '#facc15';
                context.font = '800 210px Arial';
                context.fillText(String(totalScore), 145, 800);
                context.fillStyle = '#fef3c7';
                context.font = '700 38px Arial';
                context.fillText('PONTOS', 155, 865);
                context.fillStyle = '#bef264';
                context.font = '700 46px Arial';
                context.fillText(`${medal.emoji}  RANKING ${medal.label.toUpperCase()}`, 150, 1030);
                context.fillStyle = '#fef3c7';
                context.font = '400 34px Arial';
                context.fillText(safeName, 150, 1190);
                context.fillStyle = '#cbd5e1';
                context.font = '400 26px Arial';
                context.fillText('Desafios literários da Poefo', 150, 1305);

                const posterDataUrl = canvas.toDataURL('image/png');
                const shareText = `🎮 Meu score na Arena Literária Poefo: ${totalScore} pontos, ranking ${medal.label}.`;
                sessionStorage.setItem('pendingShareScore', JSON.stringify({ score: totalScore, text: shareText, posterDataUrl }));
                window.location.href = '/publicar';
            });

            const gamesSearch = document.getElementById('games-search');
            const gameCards = [...document.querySelectorAll('.game-card')];
            const filterGames = () => {
                const query = gamesSearch.value.trim().toLocaleLowerCase();
                gameCards.forEach(card => {
                    card.hidden = query && !card.textContent.toLocaleLowerCase().includes(query);
                });
            };
            gamesSearch?.addEventListener('input', filterGames);
            document.getElementById('games-filter-btn')?.addEventListener('click', () => {
                gamesSearch?.focus();
            });

            const challengeModal = document.getElementById('game-challenge-modal');
            const gameGrid = document.getElementById('challenge-game-grid');
            const continueChallengeButton = document.getElementById('continue-game-challenge');
            const closeChallengeModal = () => {
                challengeModal.style.display = 'none';
            };
            const games = gameCards.map(card => ({
                name: card.querySelector('h3')?.textContent.trim(),
                url: card.getAttribute('href'),
                icon: card.querySelector('.card-icon')?.textContent.trim() || '🎮',
                description: card.querySelector('p')?.textContent.trim() || '',
                category: card.querySelector('.game-badge')?.textContent.trim() || 'Desafio'
            })).filter(game => game.name && game.url);
            let selectedGame = null;
            const selectGame = game => {
                selectedGame = game;
                gameGrid.querySelectorAll('.challenge-game-option').forEach(option => {
                    option.setAttribute('aria-pressed', String(option.dataset.gameUrl === game.url));
                });
                continueChallengeButton.disabled = !selectedGame;
            };
            gameGrid.replaceChildren(...games.map(game => {
                const option = document.createElement('button');
                option.type = 'button';
                option.className = 'challenge-game-option';
                option.setAttribute('aria-pressed', 'false');
                option.dataset.gameUrl = game.url;

                const icon = document.createElement('span');
                icon.className = 'challenge-game-icon';
                icon.setAttribute('aria-hidden', 'true');
                icon.textContent = game.icon;

                const copy = document.createElement('span');
                copy.className = 'challenge-game-copy';
                const name = document.createElement('span');
                name.className = 'challenge-game-name';
                name.textContent = game.name;
                const category = document.createElement('span');
                category.className = 'challenge-game-category';
                category.textContent = game.category;
                const description = document.createElement('span');
                description.className = 'challenge-game-description';
                description.textContent = game.description;
                copy.append(name, category, description);

                const check = document.createElement('span');
                check.className = 'challenge-game-check';
                check.setAttribute('aria-hidden', 'true');
                check.textContent = '✓';
                option.append(icon, copy, check);
                option.addEventListener('click', () => selectGame(game));
                return option;
            }));
            if (games.length) selectGame(games[0]);

            challengeButton?.addEventListener('click', () => {
                if (!games.length) {
                    alert('Não há jogos disponíveis para desafiar.');
                    return;
                }
                challengeModal.style.display = 'flex';
                gameGrid.querySelector('.challenge-game-option')?.focus();
            });
            challengeModal?.addEventListener('click', event => {
                if (event.target === challengeModal) closeChallengeModal();
            });
            document.addEventListener('keydown', event => {
                if (event.key === 'Escape' && challengeModal.style.display === 'flex') closeChallengeModal();
            });
            document.getElementById('close-game-challenge')?.addEventListener('click', closeChallengeModal);
            document.getElementById('cancel-game-challenge')?.addEventListener('click', closeChallengeModal);
            document.getElementById('continue-game-challenge')?.addEventListener('click', () => {
                if (!selectedGame) {
                    alert('Escolha um jogo para continuar.');
                    return;
                }
                const gameUrl = new URL(selectedGame.url, window.location.href).href;
                const userName = sessionStorage.getItem('currentUserName') || localStorage.getItem('currentUserName') || 'Um contato';
                const text = `⚔️ ${userName} desafiou você para jogar ${selectedGame.name}! Vamos jogar? ${gameUrl}`;
                sessionStorage.setItem('pendingGameChallenge', JSON.stringify({
                    gameName: selectedGame.name,
                    gameUrl,
                    text
                }));
                window.location.href = '/chat';
            });
        });