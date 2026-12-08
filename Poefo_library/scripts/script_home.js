// scripts/script_home.js

const LIVROS_API_URL = 'https://firebasestorage.googleapis.com/v0/b/captu-libraly.firebasestorage.app/o/livros_json%2Flivros.json?alt=media&token=3eaf739c-b9fc-45b7-ab15-800d9058655a';

let allBooksPoefo = [];
let openLibraryHomeRequestId = 0;
let isHomeSearchActive = false;

// Elementos DOM
let heroContainer, genreSectionsContainer, gridPoefo, gridDuckDog, genreFilters, searchInput, userAvatarElement;
let continueReadingContainer, unfinishedReadingSection, unfinishedBooksGrid, allUnfinishedToggleButton;
let allUnfinishedBooks = [];

function initDOMElements() {
    heroContainer = document.getElementById('hero-highlight');
    genreSectionsContainer = document.getElementById('dynamic-genre-sections');
    gridPoefo = document.getElementById('all-books-grid');
    gridDuckDog = document.getElementById('google-books-grid');
    genreFilters = document.getElementById('genre-filters');
    searchInput = document.getElementById('main-search');
    userAvatarElement = document.getElementById('header-user-avatar');
    continueReadingContainer = document.getElementById('continue-reading-card');
    unfinishedReadingSection = document.getElementById('unfinished-reading-section');
    unfinishedBooksGrid = document.getElementById('unfinished-books-grid');
    allUnfinishedToggleButton = document.getElementById('show-all-unfinished-books');
}

// --- CONFIGURAÇÃO DOS CARDS DE REDIRECIONAMENTO POR CATEGORIA ---
//  esta lista para alterar os textos e as imagens entre categorias.
const REDIRECT_CARDS_DATA = {
    // Card Padrão da página de Games para a Primeira Categoria
    0: {
        tag: "NOVO DESAFIO",
        title: "Acesse os games e aumente seu ranking",
        desc: "Complete desafios literários, acumule pontos e veja sua evolução continuar salva no perfil.",
        btnText: "Abrir games",
        btnUrl: "/jogos",
        
    },
    // Estrutura do 2º Campo de Redirecionamento 
    1: {
        tag: "COMUNIDADE",
        title: "Participe das discussões no Feed",
        desc: "Veja o que outros leitores estão comentando e compartilhe suas opiniões.",
        btnText: "Ver Feed",
        btnUrl: "/feed",
        
    },
    // Estrutura do 3º Campo de Redirecionamento 
    2: {
        tag: "PUBLICAÇÃO",
        title: "Escreva e publique seu próprio livro",
        desc: "Utilize nosso editor completo para criar novas histórias e compartilhar com a comunidade.",
        btnText: "Criar agora",
        btnUrl: "/criar",
        // image: "../images/banner-criacao.svg" habilitar imagens de banner
        
    }
};

// --- CARREGAR PERFIL ---
async function loadUserProfile() {
    const cachedPic = sessionStorage.getItem('currentUserPic') || '../images/user_ic.png';
    if (userAvatarElement) userAvatarElement.src = cachedPic;

    const userData = localStorage.getItem('userLogado');
    if (userData) {
        try {
            const user = JSON.parse(userData);
            if (user.img && userAvatarElement) {
                userAvatarElement.src = user.img;
            }
        } catch (e) {
            console.error("Erro ao carregar perfil:", e);
        }
    }

    const userId = sessionStorage.getItem('currentUserId') || localStorage.getItem('currentUserId');
    if (!userId || typeof firebase === 'undefined' || !window.POEFO_FIREBASE_CONFIG) return;

    try {
        if (!firebase.apps.length) firebase.initializeApp(window.POEFO_FIREBASE_CONFIG);
        const snapshot = await firebase.database().ref(`usuarios/${userId}`).once('value');
        const profile = snapshot.val() || {};
        const profilePic = profile.foto_perfil || profile.img || cachedPic;
        if (userAvatarElement) userAvatarElement.src = profilePic;
        sessionStorage.setItem('currentUserPic', profilePic);
    } catch (error) {
        console.warn('Não foi possível carregar a foto de perfil:', error);
    }
}

// --- CARREGAR APLICAÇÃO ---
async function loadApp() {
    initDOMElements();
    setupUnfinishedBooksToggle();
    loadUserProfile();
    setupFilterToggle();
    loadOpenLibraryHomeSection();

    try {
        const res = await fetch(LIVROS_API_URL);
        if (!res.ok) throw new Error("Falha ao acessar API Poefo");
        
        allBooksPoefo = await res.json();
        
        if (allBooksPoefo && allBooksPoefo.length > 0) {
            const genres = [...new Set(allBooksPoefo.map(b => b.genero).filter(g => g))];
            
            renderFilters(genres);
            renderHero(allBooksPoefo[0]);
            listenForFeaturedBook(allBooksPoefo);
            await renderMostRecentReading(allBooksPoefo);
            renderGenreSections(genres);
            renderGrid(allBooksPoefo, gridPoefo);
        }

        await loadDuckDogBooks("fiction");
        setupSearch();
    } catch (err) {
        console.error("Erro ao carregar app:", err);
        if(gridPoefo) gridPoefo.innerHTML = "<p>Erro ao carregar livros da biblioteca.</p>";
    }
}

async function loadOpenLibraryHomeSection(query = '', isSearch = false) {
    const grid = document.getElementById('open-library-home-grid');
    const status = document.getElementById('open-library-home-status');
    if (!grid || !status || !window.PoefoOpenLibrary) return;

    const requestId = ++openLibraryHomeRequestId;
    status.textContent = isSearch ? 'Buscando também na Open Library...' : 'Carregando até 200 livros...';
    grid.replaceChildren();

    try {
        const result = await window.PoefoOpenLibrary.searchBooks(query, 1);
        if (requestId !== openLibraryHomeRequestId) return;
        window.PoefoOpenLibrary.renderBookGrid(result.books, grid);
        status.textContent = isSearch
            ? `${result.books.length} resultados Open Library para "${query}".`
            : `${result.books.length} livros do catálogo Open Library.`;
    } catch (error) {
        if (requestId !== openLibraryHomeRequestId) return;
        console.error('Erro ao carregar livros da Open Library:', error);
        grid.replaceChildren();
        status.textContent = 'Não foi possível carregar o catálogo Open Library agora.';
    }
}

function listenForFeaturedBook(books) {
    try {
        if (typeof firebase === 'undefined' || !window.POEFO_FIREBASE_CONFIG) {
            throw new Error('Configuração do Firebase não disponível.');
        }
        if (!firebase.apps.length) firebase.initializeApp(window.POEFO_FIREBASE_CONFIG);

        firebase.database().ref('configuracoes/livroDestaqueId').on('value', snapshot => {
            const featuredBookId = snapshot.val();
            const featuredBook = books.find(book => String(book.id) === String(featuredBookId)) || books[0];
            renderHero(featuredBook);
        }, error => {
            console.warn('Não foi possível receber o livro em destaque do painel:', error);
        });
    } catch (error) {
        console.warn('Não foi possível conectar ao destaque do painel; mantendo o primeiro livro:', error);
    }
}

// --- RENDERIZAR LIVRO EM DESTAQUE ---
function renderHero(book) {
    if(!book || !heroContainer) return;
    heroContainer.innerHTML = `
        <div class="hero-poster-backdrop" style="background-image: url('${book.link_capa}')"></div>
        <div class="hero-poster-glow" aria-hidden="true"></div>
        <div class="hero-poster-cover">
            <img src="${book.link_capa}" alt="Capa de ${book.titulo}">
        </div>
        <div class="hero-content">
                <div class="hero-kicker-row">
                    <span class="hero-tag">Destaque da Semana</span>
                    <span class="hero-category">${book.genero || 'Poefo Library'}</span>
                </div>
            <h2 class="hero-title">${book.titulo}</h2>
            <p class="hero-desc">${book.sinopse ? book.sinopse.substring(0, 130) + '...' : 'Inicie sua leitura agora.'}</p>
                <div class="hero-poster-footer">
                    <span class="hero-poster-note">Uma leitura selecionada para você</span>
                    <button class="btn-primary" onclick="openBook('${encodeURIComponent(JSON.stringify(book))}')">Começar Leitura</button>
                </div>
        </div>
    `;
}

// --- RENDERIZAR CONTINUAR LENDO (ESTILO DA IMAGEM DE REFERÊNCIA) ---
async function renderMostRecentReading(books) {
    if (!continueReadingContainer || typeof loadAllUserBookProgress !== 'function') return;

    const progressByBook = await loadAllUserBookProgress();
    let shelf = {};
    if (window.PoefoShelf) {
        try {
            shelf = await window.PoefoShelf.load();
        } catch (error) {
            console.warn('Não foi possível carregar os dados da estante para continuar a leitura:', error);
        }
    }

    const catalogById = new Map((books || []).map(book => [String(book.id), book]));
    allUnfinishedBooks = Object.entries(progressByBook)
        .map(([bookId, progress]) => {
            const shelfEntry = shelf[bookId] || {};
            const book = progress.book_data || shelfEntry.bookData || catalogById.get(String(bookId));
            if (!book) return null;

            const currentPage = Math.max(1, Number(progress.pagina) || 1);
            const totalPages = Math.max(0, Number(progress.paginas_totais) || 0);
            const hasProgress = Number(progress.segundos) > 0 || currentPage > 1;
            const isCompleted = totalPages > 0 && currentPage >= totalPages;
            const shelfStatus = String(shelfEntry.status || '').toLocaleLowerCase('pt-BR');
            const markedAsRead = ['lido', 'concluido', 'concluído'].includes(shelfStatus);
            if (!hasProgress || isCompleted || markedAsRead) return null;

            return {
                book: { ...book, id: book.id || bookId },
                progress
            };
        })
        .filter(Boolean)
        .sort((a, b) => Number(b.progress.atualizado_em || 0) - Number(a.progress.atualizado_em || 0));

    continueReadingContainer.replaceChildren();
    unfinishedBooksGrid?.replaceChildren();

    if (!allUnfinishedBooks.length) {
        document.getElementById('continue-reading-section').hidden = true;
        if (unfinishedReadingSection) unfinishedReadingSection.hidden = true;
        return;
    }

    document.getElementById('continue-reading-section').hidden = false;
    allUnfinishedBooks.slice(0, 3).forEach(entry => {
        continueReadingContainer.append(createContinueReadingCard(entry));
    });

    if (allUnfinishedToggleButton) {
        allUnfinishedToggleButton.hidden = allUnfinishedBooks.length <= 3;
        allUnfinishedToggleButton.textContent = `Ver todos (${allUnfinishedBooks.length})`;
        allUnfinishedToggleButton.setAttribute('aria-expanded', 'false');
    }
}

function createContinueReadingCard({ book, progress }) {
    const card = document.createElement('article');
    card.className = 'cr-book-card';

    const cover = document.createElement('img');
    cover.className = 'cr-cover';
    if (book.link_capa) cover.src = book.link_capa;
    cover.alt = `Capa de ${book.titulo || 'livro'}`;
    cover.loading = 'lazy';

    const info = document.createElement('div');
    info.className = 'cr-info';

    const title = document.createElement('h3');
    title.className = 'cr-title';
    title.textContent = book.titulo || 'Livro sem título';

    const author = document.createElement('p');
    author.className = 'cr-author';
    author.textContent = book.autor || 'Autor desconhecido';

    const currentPage = Math.max(1, Number(progress?.pagina) || 1);
    const totalPages = Math.max(0, Number(progress?.paginas_totais) || 0);
    const savedProgress = totalPages ? Math.min(100, Math.round((currentPage / totalPages) * 100)) : 0;
    const progressLabel = totalPages
        ? `${savedProgress}% lido`
        : `Página ${currentPage}`;

    const progressBar = document.createElement('div');
    progressBar.className = 'cr-progress-bar-bg';
    progressBar.setAttribute('role', 'progressbar');
    progressBar.setAttribute('aria-valuemin', '0');
    progressBar.setAttribute('aria-valuemax', '100');
    progressBar.setAttribute('aria-valuenow', String(savedProgress));

    const progressFill = document.createElement('div');
    progressFill.className = 'cr-progress-fill';
    progressFill.style.width = `${savedProgress}%`;
    progressBar.append(progressFill);

    const progressText = document.createElement('div');
    progressText.className = 'cr-progress-text';
    progressText.textContent = progressLabel;

    info.append(title, author, progressBar, progressText);

    const resumeButton = document.createElement('button');
    resumeButton.className = 'btn-resume';
    resumeButton.type = 'button';
    resumeButton.textContent = 'Continuar leitura';
    resumeButton.addEventListener('click', () => {
        openBook(encodeURIComponent(JSON.stringify(book)));
    });

    card.append(cover, info, resumeButton);
    return card;
}

function setupUnfinishedBooksToggle() {
    if (!allUnfinishedToggleButton || !unfinishedReadingSection || !unfinishedBooksGrid) return;

    allUnfinishedToggleButton.addEventListener('click', () => {
        const shouldShow = unfinishedReadingSection.hidden;
        unfinishedReadingSection.hidden = !shouldShow;
        allUnfinishedToggleButton.setAttribute('aria-expanded', String(shouldShow));
        allUnfinishedToggleButton.textContent = shouldShow
            ? 'Ocultar lista'
            : `Ver todos (${allUnfinishedBooks.length})`;

        if (shouldShow) {
            unfinishedBooksGrid.replaceChildren(
                ...allUnfinishedBooks.map(createContinueReadingCard)
            );
            unfinishedReadingSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
}

// --- RENDERIZA Livros e categorias DE REDIRECIONAMENTO ---
function renderGenreSections(genres) {
    if(!genreSectionsContainer) return;

    genreSectionsContainer.innerHTML = genres.map((genre, index) => {
        const filtered = allBooksPoefo.filter(b => b.genero === genre);
        if (filtered.length === 0) return '';
        const latestBook = filtered[filtered.length - 1];

        // Pega as configurações de redirecionamento para esta posição ou aplica um padrão editável
        const redirectData = REDIRECT_CARDS_DATA[index] || {
            tag: "DESTAQUE POEFO",
            title: `Explorar mais em ${genre}`,
            desc: "Descubra novos títulos, avalie histórias e interaja com os autores.",
            btnText: "Ver categoria",
            btnUrl: "#",
            

           
        };

        return `
            <div class="genre-section" data-genre-index="${index}">
                <h2 class="section-heading">${genre}</h2>
                <div class="scroll-list">
                    ${filtered.map((b, bookIndex) => `
                        <div class="book-item native-book-card native-genre-book" data-book-index="${bookIndex}">
                            <div class="book-cover" style="background-image: url('${b.link_capa}')"></div>
                            <div class="book-title">${b.titulo}</div>
                            <div class="book-author-sub">${b.autor}</div>
                        </div>
                    `).join('')}
                </div>

                <!-- CAMPO DE REDIRECIONAMENTO DE CONTEÚDO CARDS INTERCALADOS-->
                <div class="promo-redirect-card" style="--promo-cover: url('${latestBook.link_capa}'); --promo-image: url('${redirectData.image}')">
                    <div class="promo-redirect-content">
                        <span class="hero-tag" style="color: #bfdbfe;">${redirectData.tag}</span>
                        <h2>${redirectData.title}</h2>
                        <p>${redirectData.desc}</p>
                        <a href="${redirectData.btnUrl}" class="promo-redirect-btn">${redirectData.btnText}</a>
                    </div>
                </div>
            </div>
        `;
    }).join('');

    genreSectionsContainer.querySelectorAll('.genre-section').forEach(section => {
        const genre = genres[Number(section.dataset.genreIndex)];
        const books = allBooksPoefo.filter(book => book.genero === genre);
        section.querySelectorAll('.native-genre-book').forEach(card => {
            const book = books[Number(card.dataset.bookIndex)];
            if (!book) return;
            card.addEventListener('click', () => openBook(encodeURIComponent(JSON.stringify(book))));
            addBookOptionsMenu(card, book, () => openBook(encodeURIComponent(JSON.stringify(book))));
        });
    });
}

function addBookOptionsMenu(card, book, openAction) {
    const createMenu = window.PoefoOpenLibrary?.createBookOptionsMenu;
    if (typeof createMenu !== 'function') {
        console.error('O menu de opções dos livros não foi carregado.');
        return;
    }
    card.append(createMenu(book, openAction));
}

// --- RENDERIZAR GRID COMPLETO ---
function renderGrid(list, container, options = {}) {
    if (!container) return;
    if (list.length === 0) {
        container.innerHTML = "<p>Nenhum livro encontrado.</p>";
        return;
    }

    container.innerHTML = list.map((b, index) => `
        <div class="book-item ${options.externalLink ? '' : 'native-book-card'}" data-book-index="${index}">
            <div class="book-cover" style="background-image: url('${b.link_capa}')"></div>
            <div class="book-info">
                <div class="book-title">${b.titulo}</div>
                <div class="book-author-sub">${b.autor}</div>
            </div>
        </div>
    `).join('');

    container.querySelectorAll('.book-item').forEach(card => {
        const book = list[Number(card.dataset.bookIndex)];
        if (!book) return;
        const openAction = () => {
            const encodedBook = encodeURIComponent(JSON.stringify(book));
            if (options.externalLink) {
                openDuckDogBook(encodedBook);
            } else {
                openBook(encodedBook);
            }
        };
        card.addEventListener('click', openAction);
        if (!options.externalLink) {
            addBookOptionsMenu(card, book, () => openBook(encodeURIComponent(JSON.stringify(book))));
        }
    });
}

// --- DUCKDOG API ---
async function loadDuckDogBooks(query = "fiction") {
    if (!gridDuckDog || !window.DuckDogApi) return;
    try {
        const books = await window.DuckDogApi.searchDuckDog(query);
        renderGrid(books, gridDuckDog, { externalLink: true });
    } catch (err) {
        console.error("Erro DuckDog:", err);
        gridDuckDog.innerHTML = '<p>Configure a API DuckDog para explorar novos livros.</p>';
    }
}

// --- FILTROS E PESQUISA ---
function renderFilters(genres) {
    if(!genreFilters) return;
    genreFilters.innerHTML = `<div class="genre-chip active" onclick="filterByGenre('Todos', this)">Todos</div>` +
        genres.map(g => `<div class="genre-chip" onclick="filterByGenre('${g}', this)">${g}</div>`).join('');
}

function setupSearch() {
    if(!searchInput) return;
    searchInput.addEventListener('keydown', event => {
        if (event.key !== 'Enter') return;
        event.preventDefault();

        const term = searchInput.value.trim();
        if (!term) {
            resetHomeSearch();
            return;
        }

        isHomeSearchActive = true;
        setHomeSearchLayout(true);

        const normalizedTerm = term.toLocaleLowerCase('pt-BR');
        const filteredBooks = allBooksPoefo.filter(book => {
            const searchableText = `${book.titulo || ''} ${book.autor || ''}`.toLocaleLowerCase('pt-BR');
            return searchableText.includes(normalizedTerm);
        });

        renderGrid(filteredBooks, gridPoefo);
        const poefoStatus = document.getElementById('poefo-home-search-status');
        if (poefoStatus) {
            poefoStatus.hidden = false;
            poefoStatus.textContent = `${filteredBooks.length} resultados na Poefo para "${term}".`;
        }
        loadOpenLibraryHomeSection(term, true);
    });

    searchInput.addEventListener('input', () => {
        if (!searchInput.value.trim() && isHomeSearchActive) resetHomeSearch();
    });
}

function setHomeSearchLayout(isActive) {
    const continueReadingSection = document.getElementById('continue-reading-section');
    const poefoSection = gridPoefo?.closest('.content-section');
    const openLibrarySection = document.querySelector('.home-open-library-section');
    const duckDogSection = gridDuckDog?.closest('.content-section');
    const poefoHeading = document.getElementById('poefo-books-section-heading');
    const openLibraryHeading = document.getElementById('open-library-home-heading');
    const poefoStatus = document.getElementById('poefo-home-search-status');

    if (unfinishedReadingSection) unfinishedReadingSection.style.display = isActive ? 'none' : '';
    if (heroContainer) heroContainer.style.display = isActive ? 'none' : '';
    if (genreSectionsContainer) genreSectionsContainer.style.display = isActive ? 'none' : '';
    if (genreFilters) genreFilters.style.display = isActive ? 'none' : '';
    if (continueReadingSection) continueReadingSection.style.display = isActive ? 'none' : '';
    if (duckDogSection) duckDogSection.style.display = isActive ? 'none' : '';
    if (poefoSection) poefoSection.style.marginTop = isActive ? '16px' : '50px';
    if (openLibrarySection) openLibrarySection.style.marginTop = isActive ? '18px' : '50px';
    if (poefoHeading) poefoHeading.textContent = isActive ? 'Resultados Poefo' : 'Coleção completa';
    if (openLibraryHeading) openLibraryHeading.textContent = isActive ? 'Resultados Open Library' : 'Livros para descobrir';
    if (poefoStatus) poefoStatus.hidden = !isActive;
    document.body.classList.toggle('home-search-active', isActive);
}

function resetHomeSearch() {
    if (!isHomeSearchActive) return;
    isHomeSearchActive = false;
    setHomeSearchLayout(false);
    renderGrid(allBooksPoefo, gridPoefo);
    const poefoStatus = document.getElementById('poefo-home-search-status');
    if (poefoStatus) poefoStatus.textContent = '';
    loadOpenLibraryHomeSection();
    loadDuckDogBooks('fiction');
}

function setupFilterToggle() {
    const filterButton = document.getElementById('filter-btn-trigger');
    const filterContainer = document.getElementById('genre-filters');
    if (!filterButton || !filterContainer) return;

    filterButton.addEventListener('click', () => {
        const isCollapsed = filterContainer.classList.toggle('is-collapsed');
        filterButton.setAttribute('aria-expanded', String(!isCollapsed));
        filterButton.classList.toggle('is-active', !isCollapsed);
    });
}

window.filterByGenre = (genre, el) => {
    document.querySelectorAll('.genre-chip').forEach(c => c.classList.remove('active'));
    el.classList.add('active');
    
    if (genre === 'Todos') {
        renderGrid(allBooksPoefo, gridPoefo);
        genreSectionsContainer.style.display = 'block';
        if(heroContainer) heroContainer.style.display = 'flex';
        loadDuckDogBooks("fiction");
    } else {
        renderGrid(allBooksPoefo.filter(b => b.genero === genre), gridPoefo);
        genreSectionsContainer.style.display = 'none';
        if(heroContainer) heroContainer.style.display = 'none';
        loadDuckDogBooks(genre); 
    }
};

window.openBook = (data) => {
    const bookData = JSON.parse(decodeURIComponent(data));
    sessionStorage.setItem('selectedBook', JSON.stringify(bookData));
    
    const userData = localStorage.getItem('userLogado');
    if (userData) sessionStorage.setItem('userProfile', userData);

    window.location.href = '/livro';
};

window.openDuckDogBook = (data) => {
    const bookData = JSON.parse(decodeURIComponent(data));
    if (!bookData.link_acesso) return;
    window.open(bookData.link_acesso, '_blank', 'noopener,noreferrer');
};

document.addEventListener('DOMContentLoaded', loadApp);