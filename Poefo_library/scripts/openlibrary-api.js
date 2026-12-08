(function initOpenLibraryApi(window) {
    const API_URL = 'https://openlibrary.org/search.json';
    const PAGE_SIZE = 200;
    const DEFAULT_QUERY = 'subject:fiction';
    const CACHE_PREFIX = 'poefo_openlibrary_search_v1:';
    const CACHE_TTL_MS = 6 * 60 * 60 * 1000;
    const MIN_REQUEST_INTERVAL_MS = 1000;
    const SEARCH_FIELDS = [
        'key',
        'title',
        'author_name',
        'first_publish_year',
        'cover_i',
        'edition_count',
        'subject',
        'language',
        'ia',
        'public_scan_b',
        'has_fulltext'
    ].join(',');

    let requestQueue = Promise.resolve();
    const pendingRequests = new Map();
    let optionsMenuListenersBound = false;

    function isDirectPdfUrl(value) {
        if (!value) return false;
        try {
            const url = new URL(String(value));
            return (url.protocol === 'https:' || url.protocol === 'http:')
                && /\.pdf$/i.test(decodeURIComponent(url.pathname));
        } catch {
            return false;
        }
    }

    function normalizeBook(document) {
        const key = String(document.key || '');
        if (!/^\/(?:works|books)\/OL[\w]+$/.test(key) || !document.title) return null;

        const identifier = key.split('/').pop();
        const directPdf = [
            document.pdf_url,
            document.download_url,
            document.link_acesso
        ].find(isDirectPdfUrl) || '';
        const subjects = Array.isArray(document.subject) ? document.subject : [];

        return {
            id: `openlibrary:${identifier}`,
            titulo: String(document.title),
            autor: Array.isArray(document.author_name)
                ? document.author_name.join(', ')
                : 'Autor desconhecido',
            sinopse: '',
            genero: subjects.slice(0, 3).join(', ') || 'Open Library',
            classificacao: 'Livre',
            link_capa: document.cover_i
                ? `https://covers.openlibrary.org/b/id/${encodeURIComponent(document.cover_i)}-M.jpg`
                : '',
            link_acesso: directPdf,
            origem: 'openlibrary',
            fonte: 'Open Library',
            openlibrary_key: key,
            external_url: `https://openlibrary.org${key}`,
            first_publish_year: Number(document.first_publish_year) || null,
            edition_count: Number(document.edition_count) || 0,
            ia: Array.isArray(document.ia) ? document.ia : [],
            public_scan: Boolean(document.public_scan_b)
        };
    }

    function readCachedSearch(cacheKey) {
        const cached = sessionStorage.getItem(cacheKey);
        if (!cached) return null;

        try {
            const parsed = JSON.parse(cached);
            if (Date.now() - parsed.cachedAt < CACHE_TTL_MS && Array.isArray(parsed.books)) {
                return parsed.result;
            }
        } catch (error) {
            console.warn('O cache local do catálogo Open Library está inválido:', error);
        }

        sessionStorage.removeItem(cacheKey);
        return null;
    }

    function fetchWithRateLimit(url) {
        const request = requestQueue.then(async () => {
            const lastRequestAt = Number(sessionStorage.getItem('poefo_openlibrary_last_request') || 0);
            const waitMs = Math.max(0, MIN_REQUEST_INTERVAL_MS - (Date.now() - lastRequestAt));
            if (waitMs > 0) {
                await new Promise(resolve => setTimeout(resolve, waitMs));
            }

            sessionStorage.setItem('poefo_openlibrary_last_request', String(Date.now()));
            const response = await fetch(url, {
                headers: { Accept: 'application/json' }
            });
            if (!response.ok) {
                throw new Error(`Open Library respondeu com HTTP ${response.status}.`);
            }

            return response.json();
        });

        requestQueue = request.catch(() => {});
        return request;
    }

    async function searchBooks(query = '', page = 1) {
        const normalizedQuery = String(query || '').trim() || DEFAULT_QUERY;
        const normalizedPage = Math.max(1, Math.floor(Number(page) || 1));
        const cacheKey = `${CACHE_PREFIX}${encodeURIComponent(normalizedQuery.toLocaleLowerCase())}:${normalizedPage}`;
        const cached = readCachedSearch(cacheKey);
        if (cached) return cached;
        if (pendingRequests.has(cacheKey)) return pendingRequests.get(cacheKey);

        const params = new URLSearchParams({
            q: normalizedQuery,
            page: String(normalizedPage),
            limit: String(PAGE_SIZE),
            fields: SEARCH_FIELDS,
            lang: 'pt'
        });
        const searchPromise = (async () => {
            const payload = await fetchWithRateLimit(`${API_URL}?${params.toString()}`);
            if (!Array.isArray(payload.docs)) {
                throw new Error('A resposta do catálogo Open Library não contém livros.');
            }

            const books = payload.docs.map(normalizeBook).filter(Boolean);
            const result = {
                query: normalizedQuery,
                page: normalizedPage,
                pageSize: PAGE_SIZE,
                total: Number(payload.numFound ?? payload.num_found) || 0,
                books
            };
            sessionStorage.setItem(cacheKey, JSON.stringify({
                cachedAt: Date.now(),
                books,
                result
            }));
            return result;
        })().finally(() => pendingRequests.delete(cacheKey));

        pendingRequests.set(cacheKey, searchPromise);
        return searchPromise;
    }

    function openBookDetails(book) {
        sessionStorage.setItem('selectedBook', JSON.stringify(book));
        window.location.href = '/livro';
    }

    function openPdf(book) {
        if (!isDirectPdfUrl(book.link_acesso)) return false;
        sessionStorage.setItem('selectedBook', JSON.stringify(book));
        sessionStorage.setItem('readerUrl', book.link_acesso);
        sessionStorage.setItem('readerBookId', String(book.id));
        window.location.href = '/leitor';
        return true;
    }

    function getOpenLibraryUrl(book) {
        try {
            const url = new URL(book.external_url);
            return url.protocol === 'https:' && url.hostname === 'openlibrary.org' ? url.href : '';
        } catch {
            return '';
        }
    }

    function closeBookOptionsMenus() {
        document.querySelectorAll('.book-card-options-menu:not([hidden])').forEach(menu => {
            menu.hidden = true;
            menu.closest('.book-card-options')
                ?.querySelector('.book-card-options-trigger')
                ?.setAttribute('aria-expanded', 'false');
        });
    }

    function bindBookOptionsMenuDismissal() {
        if (optionsMenuListenersBound) return;
        optionsMenuListenersBound = true;

        document.addEventListener('click', event => {
            if (!(event.target instanceof Element) || !event.target.closest('.book-card-options')) {
                closeBookOptionsMenus();
            }
        });
        document.addEventListener('keydown', event => {
            if (event.key === 'Escape') closeBookOptionsMenus();
        });
    }

    function createBookOptionsMenu(book, onOpen = () => openBookDetails(book)) {
        bindBookOptionsMenuDismissal();

        const wrapper = document.createElement('div');
        wrapper.className = 'book-card-options';

        const trigger = document.createElement('button');
        trigger.type = 'button';
        trigger.className = 'book-card-options-trigger';
        trigger.setAttribute('aria-label', `Mais opções para ${book.titulo || 'este livro'}`);
        trigger.setAttribute('aria-haspopup', 'menu');
        trigger.setAttribute('aria-expanded', 'false');
        trigger.innerHTML = '<span aria-hidden="true">⋯</span>';

        const menu = document.createElement('div');
        menu.className = 'book-card-options-menu';
        menu.setAttribute('role', 'menu');
        menu.hidden = true;

        const openOption = document.createElement('button');
        openOption.type = 'button';
        openOption.className = 'book-card-options-item';
        openOption.setAttribute('role', 'menuitem');
        const isOpenLibraryBook = book.origem === 'openlibrary';
        const directPdf = isOpenLibraryBook && isDirectPdfUrl(book.link_acesso);
        const externalUrl = isOpenLibraryBook ? getOpenLibraryUrl(book) : '';
        openOption.textContent = isOpenLibraryBook
            ? (directPdf ? 'Ler PDF' : 'Abrir Open Library')
            : 'Abrir livro';
        openOption.disabled = isOpenLibraryBook && !directPdf && !externalUrl;
        openOption.addEventListener('click', () => {
            closeBookOptionsMenus();
            if (!isOpenLibraryBook) {
                onOpen();
            } else if (directPdf) {
                openPdf(book);
            } else if (externalUrl) {
                window.open(externalUrl, '_blank', 'noopener,noreferrer');
            }
        });

        const shelfOption = document.createElement('button');
        shelfOption.type = 'button';
        shelfOption.className = 'book-card-options-item';
        shelfOption.setAttribute('role', 'menuitem');
        shelfOption.textContent = 'Adicionar à estante';
        shelfOption.addEventListener('click', async () => {
            if (!window.PoefoShelf) {
                window.alert('Não foi possível acessar a estante agora. Tente novamente.');
                return;
            }

            shelfOption.disabled = true;
            shelfOption.textContent = 'Salvando...';
            try {
                const result = await window.PoefoShelf.addBook(book);
                shelfOption.textContent = result.alreadySaved
                    ? 'Já está na estante'
                    : 'Adicionado à estante';
            } catch (error) {
                console.error('Não foi possível adicionar o livro à estante:', error);
                shelfOption.disabled = false;
                shelfOption.textContent = 'Tentar novamente';
                window.alert('Não foi possível adicionar o livro à estante. Tente novamente.');
            }
        });

        menu.append(openOption, shelfOption);
        trigger.addEventListener('click', event => {
            event.stopPropagation();
            const shouldOpen = menu.hidden;
            closeBookOptionsMenus();
            menu.hidden = !shouldOpen;
            trigger.setAttribute('aria-expanded', String(shouldOpen));
        });
        menu.addEventListener('click', event => event.stopPropagation());
        wrapper.append(trigger, menu);
        return wrapper;
    }

    function createSourceBadge() {
        const badge = document.createElement('span');
        badge.className = 'open-library-source';
        badge.setAttribute('aria-label', 'Origem: Open Library');
        badge.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M4 5.5 12 3l8 2.5v13L12 21l-8-2.5v-13Z"></path><path d="M12 3v18M7 8l3 1m-3 3 3 1m4-5 3-1m-3 5 3-1"></path></svg><span>Open Library</span>';
        return badge;
    }

    function renderBookGrid(books, container) {
        if (!container) return;
        container.replaceChildren();

        if (!books.length) {
            const empty = document.createElement('p');
            empty.className = 'open-library-empty';
            empty.textContent = 'Nenhum livro foi encontrado nesta página.';
            container.appendChild(empty);
            return;
        }

        books.forEach(book => {
            const card = document.createElement('article');
            card.className = 'book-item open-library-book';

            const coverButton = document.createElement('button');
            coverButton.type = 'button';
            coverButton.className = 'open-library-cover-link';
            coverButton.setAttribute('aria-label', `Ver detalhes de ${book.titulo}`);
            coverButton.addEventListener('click', () => openBookDetails(book));

            const cover = document.createElement('img');
            cover.className = 'open-library-cover';
            cover.src = book.link_capa || '../images/Logo_Poefo.png';
            cover.alt = book.link_capa ? `Capa de ${book.titulo}` : 'Capa indisponível';
            cover.loading = 'lazy';
            coverButton.append(cover, createSourceBadge());

            const title = document.createElement('button');
            title.type = 'button';
            title.className = 'open-library-title';
            title.textContent = book.titulo;
            title.addEventListener('click', () => openBookDetails(book));

            const author = document.createElement('p');
            author.className = 'open-library-author';
            author.textContent = book.autor;

            card.append(coverButton, title, author, createBookOptionsMenu(book));
            container.appendChild(card);
        });
    }

    window.PoefoOpenLibrary = {
        DEFAULT_QUERY,
        PAGE_SIZE,
        isDirectPdfUrl,
        normalizeBook,
        searchBooks,
        renderBookGrid,
        openBookDetails,
        openPdf,
        createBookOptionsMenu
    };
})(window);
