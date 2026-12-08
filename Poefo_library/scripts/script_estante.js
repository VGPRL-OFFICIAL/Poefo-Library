// scripts/script_estante.js

const LIVROS_API_URL = 'https://firebasestorage.googleapis.com/v0/b/captu-libraly.firebasestorage.app/o/livros_json%2Flivros.json?alt=media&token=3eaf739c-b9fc-45b7-ab15-800d9058655a';

let allPlatformBooks = [];
// Estrutura: { [bookId]: { status: 'lido' | 'adquirido' | 'futuro', atualizado_em: timestamp } }
let userShelfMap = {};
let draftShelfMap = {};

let activeStatusFilter = 'todos';
let activeGenreFilter = 'todos';
let searchTerm = '';

function escapeShelfHtml(value) {
    return String(value || '').replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[character]));
}

function encodeShelfBook(book) {
    return encodeURIComponent(JSON.stringify(book)).replace(/'/g, '%27');
}

function mergeShelfBookData(catalog, shelfMap) {
    const knownIds = new Set(catalog.map(book => String(book.id)));
    const savedBooks = Object.values(shelfMap)
        .map(entry => entry && entry.bookData)
        .filter(book => book && book.id && book.origem === 'openlibrary')
        .filter(book => !knownIds.has(String(book.id)));
    return catalog.concat(savedBooks);
}

const STATUS_LABELS = {
    lido: 'Já Lido',
    adquirido: 'Adquirido',
    futuro: 'Futuro'
};

// --- INICIALIZAÇÃO FIREBASE E USUÁRIO ---
function getUserId() {
    const sessionUid = sessionStorage.getItem('currentUserId') || localStorage.getItem('currentUserId');
    if (sessionUid) return sessionUid;

    const userData = localStorage.getItem('userLogado');
    if (userData) {
        try {
            const parsed = JSON.parse(userData);
            return parsed.uid || parsed.id || null;
        } catch (e) {
            return null;
        }
    }
    return null;
}

function initFirebase() {
    if (typeof firebase !== 'undefined' && window.POEFO_FIREBASE_CONFIG) {
        if (!firebase.apps.length) {
            firebase.initializeApp(window.POEFO_FIREBASE_CONFIG);
        }
        return true;
    }
    return false;
}

async function loadUserAvatar() {
    const avatarEl = document.getElementById('header-user-avatar');
    const cachedPic = sessionStorage.getItem('currentUserPic') || '../images/user_ic.png';
    if (avatarEl) avatarEl.src = cachedPic;

    const userId = getUserId();
    if (!userId || !initFirebase()) return;

    try {
        const snap = await firebase.database().ref(`usuarios/${userId}`).once('value');
        const profile = snap.val() || {};
        if (profile.foto_perfil || profile.img) {
            avatarEl.src = profile.foto_perfil || profile.img;
        }
    } catch (err) {
        console.warn('Erro ao carregar avatar na estante:', err);
    }
}

// --- SINCRONIZAÇÃO COM BANCO DE DADOS ---
async function loadUserShelfFromDB() {
    if (window.PoefoShelf) {
        userShelfMap = await window.PoefoShelf.load();
        return;
    }

    const userId = getUserId();
    const localKey = `poefo_estante_${userId || 'guest'}`;

    if (userId && initFirebase()) {
        try {
            const snapshot = await firebase.database().ref(`usuarios/${userId}/minha_estante`).once('value');
            const dbData = snapshot.val();
            if (dbData) {
                userShelfMap = dbData;
                localStorage.setItem(localKey, JSON.stringify(userShelfMap));
                return;
            }
        } catch (error) {
            console.warn('Falha ao ler estante do Firebase, usando cache local:', error);
        }
    }

    const cached = localStorage.getItem(localKey);
    userShelfMap = cached ? JSON.parse(cached) : {};
}

async function persistUserShelfToDB(updatedMap) {
    userShelfMap = { ...updatedMap };
    if (window.PoefoShelf) {
        const result = await window.PoefoShelf.save(userShelfMap);
        showToast(result.error
            ? 'Salvo localmente (erro de conexão com servidor).'
            : 'Estante salva com sucesso!');
        return;
    }

    const userId = getUserId();
    const localKey = `poefo_estante_${userId || 'guest'}`;

    localStorage.setItem(localKey, JSON.stringify(userShelfMap));

    if (userId && initFirebase()) {
        try {
            await firebase.database().ref(`usuarios/${userId}/minha_estante`).set(userShelfMap);
        } catch (error) {
            console.error('Erro ao salvar estante no Firebase:', error);
            showToast('Salvo localmente (erro de conexão com servidor).');
            return;
        }
    }
    showToast('Estante salva com sucesso!');
}

// --- CARREGAR CATÁLOGO DA PLATAFORMA ---
async function initShelfApp() {
    loadUserAvatar();
    setupEventListeners();

    try {
        const response = await fetch(LIVROS_API_URL);
        if (!response.ok) throw new Error('Erro ao carregar catálogo');
        allPlatformBooks = await response.json();

        await loadUserShelfFromDB();
        allPlatformBooks = mergeShelfBookData(allPlatformBooks, userShelfMap);
        populateGenreDropdown();
        renderBookshelf();
    } catch (error) {
        console.error(error);
        document.getElementById('bookshelf-container').innerHTML = `
            <div class="empty-shelf-state">
                <h3>Não foi possível carregar os livros</h3>
                <p>Verifique sua conexão e tente novamente.</p>
            </div>
        `;
    }
}

function populateGenreDropdown() {
    const select = document.getElementById('genre-select-filter');
    if (!select) return;

    const genres = [...new Set(allPlatformBooks.map(b => b.genero).filter(Boolean))];
    genres.forEach(genre => {
        const option = document.createElement('option');
        option.value = genre;
        option.textContent = genre;
        select.appendChild(option);
    });
}

// --- RENDERIZAÇÃO DA ESTANTE PRINCIPAL ---
function getBooksPerShelf() {
    if (window.innerWidth < 600) return 2;
    if (window.innerWidth < 960) return 4;
    return 6;
}

function renderBookshelf() {
    const container = document.getElementById('bookshelf-container');
    if (!container) return;

    let shelfBooks = allPlatformBooks
        .filter(book => Boolean(userShelfMap[String(book.id)]))
        .map(book => ({
            ...book,
            shelfStatus: userShelfMap[String(book.id)].status || 'adquirido'
        }));

    if (activeStatusFilter !== 'todos') {
        shelfBooks = shelfBooks.filter(b => b.shelfStatus === activeStatusFilter);
    }

    if (activeGenreFilter !== 'todos') {
        shelfBooks = shelfBooks.filter(b => b.genero === activeGenreFilter);
    }

    if (searchTerm.trim() !== '') {
        const q = searchTerm.toLowerCase();
        shelfBooks = shelfBooks.filter(b =>
            (b.titulo && b.titulo.toLowerCase().includes(q)) ||
            (b.autor && b.autor.toLowerCase().includes(q))
        );
    }

    if (shelfBooks.length === 0) {
        const isTotallyEmpty = Object.keys(userShelfMap).length === 0;
        container.innerHTML = `
            <div class="empty-shelf-state">
                <h3>${isTotallyEmpty ? 'Sua estante ainda está vazia' : 'Nenhum livro encontrado neste filtro'}</h3>
                <p>${isTotallyEmpty
                    ? 'Clique no botão de editar no topo para escolher livros da estante da biblioteca.'
                    : 'Tente alterar a tag selecionada ou limpar a busca.'}</p>
                ${isTotallyEmpty ? '<button class="btn-empty-action" onclick="openEditModal()">Escolher Livros</button>' : ''}
            </div>
        `;
        return;
    }

    const perShelf = getBooksPerShelf();
    const shelves = [];
    for (let i = 0; i < shelfBooks.length; i += perShelf) {
        shelves.push(shelfBooks.slice(i, i + perShelf));
    }

    container.innerHTML = shelves.map(rowBooks => `
        <div class="shelf-row">
            <div class="shelf-books-track">
                ${rowBooks.map(book => `
                    <div class="shelf-book-card" onclick="openBookReader('${encodeShelfBook(book)}')">
                        <div class="shelf-book-cover-box">
                            <span class="book-status-tag tag-${book.shelfStatus}">
                                ${STATUS_LABELS[book.shelfStatus]}
                            </span>
                            ${book.origem === 'openlibrary' ? '<span class="book-source-tag">Open Library</span>' : ''}
                            <img src="${escapeShelfHtml(book.link_capa)}" alt="${escapeShelfHtml(book.titulo)}" loading="lazy">
                            <div class="quick-tag-switcher" onclick="event.stopPropagation()">
                                <button class="quick-tag-btn" title="Marcar como Lido" onclick="quickChangeStatus('${book.id}', 'lido')">Lido</button>
                                <button class="quick-tag-btn" title="Marcar como Adquirido" onclick="quickChangeStatus('${book.id}', 'adquirido')">Adq.</button>
                                <button class="quick-tag-btn" title="Marcar como Futuro" onclick="quickChangeStatus('${book.id}', 'futuro')">Futuro</button>
                            </div>
                        </div>
                        <div class="shelf-book-meta">
                            <div class="shelf-book-title" title="${escapeShelfHtml(book.titulo)}">${escapeShelfHtml(book.titulo)}</div>
                            <div class="shelf-book-author">${escapeShelfHtml(book.autor || 'Autor desconhecido')}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="shelf-plank" aria-hidden="true"></div>
        </div>
    `).join('');
}

// --- TROCA RÁPIDA DE TAG NA PRATELEIRA ---
window.quickChangeStatus = async (bookId, newStatus) => {
    const id = String(bookId);
    if (!userShelfMap[id]) return;

    userShelfMap[id] = {
        ...userShelfMap[id],
        status: newStatus,
        atualizado_em: Date.now()
    };

    renderBookshelf();
    await persistUserShelfToDB(userShelfMap);
};

// --- ABRIR LEITURA DO LIVRO ---
window.openBookReader = (encodedBook) => {
    const bookData = JSON.parse(decodeURIComponent(encodedBook));
    sessionStorage.setItem('selectedBook', JSON.stringify(bookData));
    const userData = localStorage.getItem('userLogado');
    if (userData) sessionStorage.setItem('userProfile', userData);
    window.location.href = '/livro';
};

// --- MODAL: CATÁLOGO EM FORMATO DE ESTANTE ---
window.openEditModal = () => {
    draftShelfMap = JSON.parse(JSON.stringify(userShelfMap));
    document.getElementById('catalog-search-input').value = '';
    renderCatalogShelfPicker('');
    document.getElementById('edit-shelf-modal').classList.add('is-open');
};

function closeEditModal() {
    document.getElementById('edit-shelf-modal').classList.remove('is-open');
}

function getPickerBooksPerShelf() {
    if (window.innerWidth < 600) return 3;
    if (window.innerWidth < 820) return 4;
    return 5;
}

function renderCatalogShelfPicker(filterQuery = '') {
    const scrollContainer = document.getElementById('catalog-selection-list');
    const countLabel = document.getElementById('modal-selection-count');
    if (!scrollContainer) return;

    const selectedCount = Object.keys(draftShelfMap).length;
    countLabel.textContent = `${selectedCount} na estante`;

    const filteredCatalog = allPlatformBooks.filter(book => {
        if (!filterQuery) return true;
        const q = filterQuery.toLowerCase();
        return (book.titulo && book.titulo.toLowerCase().includes(q)) ||
               (book.autor && book.autor.toLowerCase().includes(q));
    });

    if (filteredCatalog.length === 0) {
        scrollContainer.innerHTML = `<p style="text-align:center; padding:32px;">Nenhum livro encontrado na biblioteca.</p>`;
        return;
    }

    const perShelf = getPickerBooksPerShelf();
    const shelfRows = [];
    for (let i = 0; i < filteredCatalog.length; i += perShelf) {
        shelfRows.push(filteredCatalog.slice(i, i + perShelf));
    }

    scrollContainer.innerHTML = shelfRows.map(rowBooks => `
        <div class="picker-shelf-row">
            <div class="picker-shelf-track">
                ${rowBooks.map(book => {
                    const id = String(book.id);
                    const isSelected = Boolean(draftShelfMap[id]);
                    const currentStatus = isSelected ? draftShelfMap[id].status : 'adquirido';

                    return `
                        <div class="picker-book-slot ${isSelected ? 'is-selected' : ''}" id="picker-slot-${id}">
                            <div class="picker-cover-frame" onclick="toggleBookInDraft('${id}')" title="${isSelected ? 'Remover da minha estante' : 'Colocar na minha estante'}">
                                <span class="picker-check-badge">${isSelected ? '✓ Na estante' : '+ Pegar'}</span>
                                <img src="${escapeShelfHtml(book.link_capa)}" alt="${escapeShelfHtml(book.titulo)}" loading="lazy">
                            </div>
                            <div class="picker-book-title" title="${escapeShelfHtml(book.titulo)}">${escapeShelfHtml(book.titulo)}</div>
                            ${book.origem === 'openlibrary' ? '<div class="picker-book-source">Open Library</div>' : ''}
                            <select class="picker-status-select" onchange="changeDraftBookStatus('${id}', this.value)">
                                <option value="adquirido" ${currentStatus === 'adquirido' ? 'selected' : ''}>Adquirido</option>
                                <option value="lido" ${currentStatus === 'lido' ? 'selected' : ''}>Já Lido</option>
                                <option value="futuro" ${currentStatus === 'futuro' ? 'selected' : ''}>Futuro</option>
                            </select>
                        </div>
                    `;
                }).join('')}
            </div>
            <div class="picker-shelf-plank" aria-hidden="true"></div>
        </div>
    `).join('');
}

window.toggleBookInDraft = (bookId) => {
    const slot = document.getElementById(`picker-slot-${bookId}`);
    const selectEl = slot?.querySelector('.picker-status-select');
    const chosenStatus = selectEl ? selectEl.value : 'adquirido';

    if (draftShelfMap[bookId]) {
        delete draftShelfMap[bookId];
    } else {
        const bookData = allPlatformBooks.find(book => String(book.id) === String(bookId));
        draftShelfMap[bookId] = {
            status: chosenStatus,
            atualizado_em: Date.now(),
            ...(bookData ? { bookData } : {})
        };
    }

    const query = document.getElementById('catalog-search-input').value;
    renderCatalogShelfPicker(query);
};

window.changeDraftBookStatus = (bookId, newStatus) => {
    if (!draftShelfMap[bookId]) {
        const bookData = allPlatformBooks.find(book => String(book.id) === String(bookId));
        draftShelfMap[bookId] = {
            status: newStatus,
            atualizado_em: Date.now(),
            ...(bookData ? { bookData } : {})
        };
        const query = document.getElementById('catalog-search-input').value;
        renderCatalogShelfPicker(query);
    } else {
        draftShelfMap[bookId].status = newStatus;
        draftShelfMap[bookId].atualizado_em = Date.now();
    }
};

// --- EVENTOS ---
function setupEventListeners() {
    document.getElementById('open-edit-modal')?.addEventListener('click', openEditModal);
    document.getElementById('close-edit-modal')?.addEventListener('click', closeEditModal);
    document.getElementById('cancel-edit-modal')?.addEventListener('click', closeEditModal);

    document.getElementById('save-shelf-changes')?.addEventListener('click', async () => {
        await persistUserShelfToDB(draftShelfMap);
        renderBookshelf();
        closeEditModal();
    });

    document.getElementById('catalog-search-input')?.addEventListener('input', (e) => {
        renderCatalogShelfPicker(e.target.value);
    });

    document.getElementById('shelf-search')?.addEventListener('input', (e) => {
        searchTerm = e.target.value;
        renderBookshelf();
    });

    document.getElementById('genre-select-filter')?.addEventListener('change', (e) => {
        activeGenreFilter = e.target.value;
        renderBookshelf();
    });

    document.querySelectorAll('.status-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            document.querySelectorAll('.status-chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            activeStatusFilter = chip.dataset.status;
            renderBookshelf();
        });
    });

    window.addEventListener('resize', () => {
        renderBookshelf();
        if (document.getElementById('edit-shelf-modal')?.classList.contains('is-open')) {
            const q = document.getElementById('catalog-search-input')?.value || '';
            renderCatalogShelfPicker(q);
        }
    });
}

function showToast(message) {
    const toast = document.getElementById('shelf-toast');
    if (!toast) return;
    toast.textContent = message;
    toast.classList.add('show');
    setTimeout(() => toast.classList.remove('show'), 3000);
}

document.addEventListener('DOMContentLoaded', initShelfApp);

// scripts/script_perfil_estante.js

const PROFILE_LIVROS_API_URL = 'https://firebasestorage.googleapis.com/v0/b/captu-libraly.firebasestorage.app/o/livros_json%2Flivros.json?alt=media&token=3eaf739c-b9fc-45b7-ab15-800d9058655a';

const PROFILE_STATUS_LABELS = {
    lido: 'Já Lido',
    adquirido: 'Adquirido',
    futuro: 'Futuro'
};

let profileAllBooks = [];
let profileShelfMap = {};
let profileActiveStatus = 'todos';
let profileActiveGenre = 'todos';
let viewedUserId = null;
let loggedUserId = null;

function getLoggedUserId() {
    const uid = sessionStorage.getItem('currentUserId') || localStorage.getItem('currentUserId');
    if (uid) return String(uid);

    const raw = localStorage.getItem('userLogado');
    if (raw) {
        try {
            const parsed = JSON.parse(raw);
            if (parsed.uid || parsed.id) return String(parsed.uid || parsed.id);
        } catch (e) {
            return null;
        }
    }
    return null;
}

function resolveViewedUserId() {
    const params = new URLSearchParams(window.location.search);
    const paramId = params.get('uid') || params.get('id') || params.get('user');
    if (paramId) return String(paramId);

    const sessionViewed = sessionStorage.getItem('viewedUserId') || sessionStorage.getItem('profileUserId');
    if (sessionViewed) return String(sessionViewed);

    return getLoggedUserId();
}

function ensureFirebaseReady() {
    if (typeof firebase !== 'undefined' && window.POEFO_FIREBASE_CONFIG) {
        if (!firebase.apps.length) {
            firebase.initializeApp(window.POEFO_FIREBASE_CONFIG);
        }
        return true;
    }
    return false;
}

async function loadProfileShelfConfig(targetUserId) {
    const localKey = `poefo_estante_${targetUserId || 'guest'}`;

    if (targetUserId && ensureFirebaseReady()) {
        try {
            const snap = await firebase.database().ref(`usuarios/${targetUserId}/minha_estante`).once('value');
            const dbShelf = snap.val();
            if (dbShelf) {
                profileShelfMap = dbShelf;
                localStorage.setItem(localKey, JSON.stringify(profileShelfMap));
                return;
            }
        } catch (err) {
            console.warn('Erro ao carregar estante do perfil no Firebase:', err);
        }
    }

    const cached = localStorage.getItem(localKey);
    profileShelfMap = cached ? JSON.parse(cached) : {};
}

function getProfileBooksPerShelf() {
    if (window.innerWidth < 600) return 2;
    if (window.innerWidth < 960) return 4;
    return 6;
}

function populateProfileGenres(selectedBooks) {
    const select = document.getElementById('profile-genre-select');
    if (!select) return;

    const currentValue = select.value;
    select.innerHTML = `<option value="todos">Todos os gêneros</option>`;

    const genres = [...new Set(selectedBooks.map(b => b.genero).filter(Boolean))];
    genres.forEach(genre => {
        const opt = document.createElement('option');
        opt.value = genre;
        opt.textContent = genre;
        select.appendChild(opt);
    });

    if (genres.includes(currentValue)) {
        select.value = currentValue;
        profileActiveGenre = currentValue;
    } else {
        profileActiveGenre = 'todos';
    }
}

function renderProfileBookshelf() {
    const container = document.getElementById('profile-bookshelf-container');
    if (!container) return;

    const isOwner = Boolean(loggedUserId && viewedUserId && loggedUserId === viewedUserId);

    let shelfBooks = profileAllBooks
        .filter(book => Boolean(profileShelfMap[String(book.id)]))
        .map(book => ({
            ...book,
            shelfStatus: profileShelfMap[String(book.id)].status || 'adquirido'
        }));

    if (profileActiveStatus !== 'todos') {
        shelfBooks = shelfBooks.filter(b => b.shelfStatus === profileActiveStatus);
    }

    if (profileActiveGenre !== 'todos') {
        shelfBooks = shelfBooks.filter(b => b.genero === profileActiveGenre);
    }

    if (shelfBooks.length === 0) {
        const hasAnyBookOnShelf = Object.keys(profileShelfMap).length > 0;
        container.innerHTML = `
            <div class="empty-shelf-state">
                <h3>${hasAnyBookOnShelf ? 'Nenhum livro neste filtro' : 'Estante vazia'}</h3>
                <p>${hasAnyBookOnShelf
                    ? 'Tente mudar a tag ou o gênero selecionado.'
                    : (isOwner
                        ? 'Adicione livros na página Minha Estante para exibi-los no seu perfil.'
                        : 'Este usuário ainda não adicionou livros à estante.')}</p>
            </div>
        `;
        return;
    }

    const perShelf = getProfileBooksPerShelf();
    const shelves = [];
    for (let i = 0; i < shelfBooks.length; i += perShelf) {
        shelves.push(shelfBooks.slice(i, i + perShelf));
    }

    container.innerHTML = shelves.map(rowBooks => `
        <div class="shelf-row">
            <div class="shelf-books-track">
                ${rowBooks.map(book => `
                    <div class="shelf-book-card" onclick="openProfileBook('${encodeShelfBook(book)}')">
                        <div class="shelf-book-cover-box">
                            <span class="book-status-tag tag-${book.shelfStatus}">
                                ${PROFILE_STATUS_LABELS[book.shelfStatus]}
                            </span>
                            ${book.origem === 'openlibrary' ? '<span class="book-source-tag">Open Library</span>' : ''}
                            <img src="${escapeShelfHtml(book.link_capa)}" alt="${escapeShelfHtml(book.titulo)}" loading="lazy">
                            ${isOwner ? `
                                <div class="quick-tag-switcher" onclick="event.stopPropagation()">
                                    <button type="button" class="quick-tag-btn" onclick="updateOwnerShelfTag('${book.id}', 'lido')">Lido</button>
                                    <button type="button" class="quick-tag-btn" onclick="updateOwnerShelfTag('${book.id}', 'adquirido')">Adq.</button>
                                    <button type="button" class="quick-tag-btn" onclick="updateOwnerShelfTag('${book.id}', 'futuro')">Futuro</button>
                                </div>
                            ` : ''}
                        </div>
                        <div class="shelf-book-meta">
                            <div class="shelf-book-title" title="${escapeShelfHtml(book.titulo)}">${escapeShelfHtml(book.titulo)}</div>
                            <div class="shelf-book-author">${escapeShelfHtml(book.autor || 'Autor desconhecido')}</div>
                        </div>
                    </div>
                `).join('')}
            </div>
            <div class="shelf-plank" aria-hidden="true"></div>
        </div>
    `).join('');
}

window.updateOwnerShelfTag = async (bookId, newStatus) => {
    const id = String(bookId);
    if (!loggedUserId || loggedUserId !== viewedUserId || !profileShelfMap[id]) return;

    profileShelfMap[id] = {
        ...profileShelfMap[id],
        status: newStatus,
        atualizado_em: Date.now()
    };

    localStorage.setItem(`poefo_estante_${loggedUserId}`, JSON.stringify(profileShelfMap));
    if (ensureFirebaseReady()) {
        try {
            await firebase.database().ref(`usuarios/${loggedUserId}/minha_estante`).set(profileShelfMap);
        } catch (err) {
            console.warn('Erro ao atualizar tag no Firebase:', err);
        }
    }
    renderProfileBookshelf();
};

window.openProfileBook = (encodedBook) => {
    const bookData = JSON.parse(decodeURIComponent(encodedBook));
    sessionStorage.setItem('selectedBook', JSON.stringify(bookData));
    window.location.href = '/livro';
};

function setupProfileShelfEvents() {
    document.querySelectorAll('#profile-status-filters .status-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            document.querySelectorAll('#profile-status-filters .status-chip').forEach(c => c.classList.remove('active'));
            chip.classList.add('active');
            profileActiveStatus = chip.dataset.status;
            renderProfileBookshelf();
        });
    });

    document.getElementById('profile-genre-select')?.addEventListener('change', (e) => {
        profileActiveGenre = e.target.value;
        renderProfileBookshelf();
    });

    window.addEventListener('resize', () => renderProfileBookshelf());
}

async function initProfileShelf(customTargetUserId = null) {
    loggedUserId = getLoggedUserId();
    viewedUserId = customTargetUserId ? String(customTargetUserId) : resolveViewedUserId();

    const sectionEl = document.getElementById('profile-shelf-section');
    const titleEl = document.getElementById('profile-shelf-title');
    const isOwner = Boolean(loggedUserId && viewedUserId && loggedUserId === viewedUserId);

    if (sectionEl) {
        sectionEl.classList.toggle('is-visitor', !isOwner);
    }
    if (titleEl) {
        titleEl.textContent = isOwner ? 'Minha Estante' : 'Estante do Leitor';
    }

    setupProfileShelfEvents();

    try {
        const res = await fetch(PROFILE_LIVROS_API_URL);
        if (!res.ok) throw new Error('Falha ao carregar catálogo de livros');
        profileAllBooks = await res.json();

        await loadProfileShelfConfig(viewedUserId);
        profileAllBooks = mergeShelfBookData(profileAllBooks, profileShelfMap);

        const selectedBooks = profileAllBooks.filter(b => Boolean(profileShelfMap[String(b.id)]));
        populateProfileGenres(selectedBooks);
        renderProfileBookshelf();
    } catch (err) {
        console.error('Erro ao inicializar estante no perfil:', err);
        const container = document.getElementById('profile-bookshelf-container');
        if (container) {
            container.innerHTML = `<div class="empty-shelf-state"><p>Não foi possível carregar a estante agora.</p></div>`;
        }
    }
}

document.addEventListener('DOMContentLoaded', () => {
    initProfileShelf();
});