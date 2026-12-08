// Eu salvo e consulto o progresso de leitura no Firebase Realtime Database.
const FIREBASE_PROGRESS_CONFIG = window.POEFO_FIREBASE_CONFIG;

function ensureFirebaseProgress() {
    if (typeof firebase === 'undefined' || !firebase.apps || !FIREBASE_PROGRESS_CONFIG?.apiKey) {
        console.warn('Firebase não está disponível nesta página.');
        return false;
    }
    if (!firebase.apps.length) {
        firebase.initializeApp(FIREBASE_PROGRESS_CONFIG);
    }
    return true;
}

function getCurrentUserId() {
    return sessionStorage.getItem('currentUserId') || localStorage.getItem('currentUserId') || null;
}

function formatDuration(totalSeconds = 0) {
    const hours = Math.floor(totalSeconds / 3600);
    const minutes = Math.floor((totalSeconds % 3600) / 60);
    return `${hours}h ${minutes}m`;
}

function getScoreMedal(totalScore = 0) {
    if (totalScore >= 1500) return { emoji: '🥇', label: 'Ouro', variant: 'gold' };
    if (totalScore >= 500) return { emoji: '🥈', label: 'Prata', variant: 'silver' };
    return { emoji: '🥉', label: 'Bronze', variant: 'bronze' };
}

function getReadingMedal(totalSeconds = 0) {
    const hours = totalSeconds / 3600;
    if (hours >= 15) return { emoji: '🥇', label: 'Ouro', variant: 'gold' };
    if (hours >= 5) return { emoji: '🥈', label: 'Prata', variant: 'silver' };
    return { emoji: '🥉', label: 'Bronze', variant: 'bronze' };
}

function setMedalBadge(id, medal) {
    const badgeEl = document.getElementById(id);
    if (!badgeEl) return;
    badgeEl.textContent = `${medal.emoji} ${medal.label}`;
    badgeEl.className = `medal-badge medal-badge--${medal.variant}`;
}

function refreshProgressUI(totalScore = 0, totalSeconds = 0) {
    const scoreEl = document.getElementById('total-score-value');
    const timeEl = document.getElementById('total-time-value');
    const profileScoreEl = document.getElementById('stat-score');
    const profileTimeEl = document.getElementById('stat-hours');
    const readerTimeEl = document.getElementById('reader-time-value');

    if (scoreEl) scoreEl.innerText = totalScore;
    if (timeEl) timeEl.innerText = formatDuration(totalSeconds);
    if (profileScoreEl) profileScoreEl.innerText = totalScore;
    if (profileTimeEl) profileTimeEl.innerText = formatDuration(totalSeconds);
    if (readerTimeEl) readerTimeEl.innerText = formatDuration(totalSeconds);

    const scoreMedal = getScoreMedal(totalScore);
    const timeMedal = getReadingMedal(totalSeconds);

    setMedalBadge('score-medal-badge', scoreMedal);
    setMedalBadge('stat-score-medal', scoreMedal);
    setMedalBadge('time-medal-badge', timeMedal);
    setMedalBadge('stat-hours-medal', timeMedal);
}

async function loadUserProgressSummary() {
    const userId = getCurrentUserId();
    if (!userId || !ensureFirebaseProgress()) return;

    try {
        const snapshot = await firebase.database().ref(`usuarios/${userId}`).once('value');
        const data = snapshot.val() || {};
        const totalScore = Number(data.pontuacao_total) || 0;
        const totalSeconds = Number(data.horas_lidas_segundos) || 0;
        refreshProgressUI(totalScore, totalSeconds);
        return { totalScore, totalSeconds };
    } catch (error) {
        console.error('Erro ao carregar progresso do usuário:', error);
        return null;
    }
}

async function incrementUserScore(points = 0) {
    const userId = getCurrentUserId();
    if (!points) return false;
    if (!userId || !ensureFirebaseProgress()) {
        await saveUserProgressLocalFallback(points, 0);
        return false;
    }

    try {
        const scoreRef = firebase.database().ref(`usuarios/${userId}/pontuacao_total`);
        await scoreRef.transaction(current => {
            const value = typeof current === 'number' ? current : 0;
            return value + points;
        });
        await loadUserProgressSummary();
        return true;
    } catch (error) {
        console.error('Erro ao incrementar pontuação:', error);
        await saveUserProgressLocalFallback(points, 0);
        return false;
    }
}

async function addUserReadingSeconds(seconds = 0) {
    const userId = getCurrentUserId();
    if (!userId || !seconds || !ensureFirebaseProgress()) return;

    try {
        const timeRef = firebase.database().ref(`usuarios/${userId}/horas_lidas_segundos`);
        await timeRef.transaction(current => {
            const value = typeof current === 'number' ? current : 0;
            return value + seconds;
        });
        await loadUserProgressSummary();
    } catch (error) {
        console.error('Erro ao atualizar horas de leitura:', error);
    }
}

async function loadUserBookProgress(bookId) {
    if (!bookId) return null;
    const userId = getCurrentUserId();
    if (userId && ensureFirebaseProgress()) {
        try {
            const snapshot = await firebase.database()
                .ref(`usuarios/${userId}/progresso_leitura/${bookId}`)
                .once('value');
            return snapshot.val() || null;
        } catch (error) {
            console.warn('Erro ao carregar progresso do livro:', error);
        }
    }

    try {
        return JSON.parse(localStorage.getItem(`reading_progress_${bookId}`)) || null;
    } catch (error) {
        return null;
    }
}

async function loadAllUserBookProgress() {
    const progressEntries = {};

    for (let index = 0; index < localStorage.length; index += 1) {
        const key = localStorage.key(index);
        if (!key || !key.startsWith('reading_progress_')) continue;

        const bookId = key.slice('reading_progress_'.length);
        try {
            const progress = JSON.parse(localStorage.getItem(key));
            if (progress && typeof progress === 'object') {
                progressEntries[bookId] = progress;
            }
        } catch (error) {
            console.warn(`O progresso local do livro ${bookId} está inválido:`, error);
        }
    }

    const userId = getCurrentUserId();
    if (!userId || !ensureFirebaseProgress()) return progressEntries;

    try {
        const snapshot = await firebase.database()
            .ref(`usuarios/${userId}/progresso_leitura`)
            .once('value');
        const remoteEntries = snapshot.val() || {};

        Object.entries(remoteEntries).forEach(([bookId, progress]) => {
            if (!progress || typeof progress !== 'object') return;
            const localProgress = progressEntries[bookId] || {};
            progressEntries[bookId] = {
                ...localProgress,
                ...progress,
                ...(!progress.book_data && localProgress.book_data
                    ? { book_data: localProgress.book_data }
                    : {})
            };
        });
    } catch (error) {
        console.warn('Erro ao carregar o histórico de leitura:', error);
    }

    return progressEntries;
}

async function saveUserBookProgress(bookId, page = 1, seconds = 0, totalPages = 0, bookData = null) {
    if (!bookId) return;
    const safePage = Math.max(1, Number(page) || 1);
    const safeSeconds = Math.max(0, Number(seconds) || 0);
    const userId = getCurrentUserId();
    const safeBookData = bookData && typeof bookData === 'object'
        ? {
            id: String(bookData.id || bookId),
            titulo: String(bookData.titulo || ''),
            autor: String(bookData.autor || ''),
            link_capa: String(bookData.link_capa || ''),
            link_acesso: String(bookData.link_acesso || ''),
            origem: String(bookData.origem || ''),
            external_url: String(bookData.external_url || ''),
            openlibrary_key: String(bookData.openlibrary_key || ''),
            sinopse: String(bookData.sinopse || ''),
            genero: String(bookData.genero || '')
        }
        : null;

    if (userId && ensureFirebaseProgress()) {
        try {
            const progressRef = firebase.database().ref(`usuarios/${userId}/progresso_leitura/${bookId}`);
            await progressRef.transaction(current => ({
                ...(current || {}),
                pagina: safePage,
                segundos: (Number(current?.segundos) || 0) + safeSeconds,
                paginas_totais: Math.max(Number(totalPages) || 0, Number(current?.paginas_totais) || 0),
                ...((safeBookData || current?.book_data)
                    ? { book_data: safeBookData || current.book_data }
                    : {}),
                atualizado_em: firebase.database.ServerValue.TIMESTAMP
            }));
            return;
        } catch (error) {
            console.warn('Erro ao salvar progresso do livro:', error);
        }
    }

    const key = `reading_progress_${bookId}`;
    let stored = {};
    try {
        stored = JSON.parse(localStorage.getItem(key)) || {};
    } catch (error) {
        stored = {};
    }
    localStorage.setItem(key, JSON.stringify({
        pagina: safePage,
        segundos: (Number(stored.segundos) || 0) + safeSeconds,
        paginas_totais: Math.max(Number(totalPages) || 0, Number(stored.paginas_totais) || 0),
        ...((safeBookData || stored.book_data)
            ? { book_data: safeBookData || stored.book_data }
            : {}),
        atualizado_em: Date.now()
    }));
}

async function saveUserProgressLocalFallback(points = 0, seconds = 0) {
    const storedScore = Number(localStorage.getItem('poefo_total_score')) || 0;
    const storedSeconds = Number(localStorage.getItem('poefo_total_read_seconds')) || 0;
    if (points) localStorage.setItem('poefo_total_score', storedScore + points);
    if (seconds) localStorage.setItem('poefo_total_read_seconds', storedSeconds + seconds);
    refreshProgressUI(storedScore + points, storedSeconds + seconds);
}

async function loadUserProgressFallback() {
    const storedScore = Number(localStorage.getItem('poefo_total_score')) || 0;
    const storedSeconds = Number(localStorage.getItem('poefo_total_read_seconds')) || 0;
    refreshProgressUI(storedScore, storedSeconds);
    return { totalScore: storedScore, totalSeconds: storedSeconds };
}
