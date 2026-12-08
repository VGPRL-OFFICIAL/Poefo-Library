(function initPoefoShelf(window) {
    function getUserId() {
        const storedId = sessionStorage.getItem('currentUserId') || localStorage.getItem('currentUserId');
        if (storedId) return storedId;

        try {
            const user = JSON.parse(localStorage.getItem('userLogado') || 'null');
            return user?.uid || user?.id || null;
        } catch (error) {
            console.warn('Não foi possível ler o usuário salvo para a estante:', error);
            return null;
        }
    }

    function getLocalShelfKey(userId) {
        return `poefo_estante_${userId || 'guest'}`;
    }

    function getLocalShelf(userId) {
        const stored = localStorage.getItem(getLocalShelfKey(userId));
        return stored ? JSON.parse(stored) : {};
    }

    function getDatabase() {
        if (typeof firebase === 'undefined' || !window.POEFO_FIREBASE_CONFIG
            || typeof firebase.database !== 'function') return null;
        if (!firebase.apps.length) firebase.initializeApp(window.POEFO_FIREBASE_CONFIG);
        return firebase.database();
    }

    async function load() {
        const userId = getUserId();
        const localShelf = getLocalShelf(userId);
        const database = userId ? getDatabase() : null;
        if (!database) return localShelf;

        try {
            const snapshot = await database.ref(`usuarios/${userId}/minha_estante`).once('value');
            const remoteShelf = snapshot.val();
            if (remoteShelf && typeof remoteShelf === 'object') {
                const mergedShelf = { ...localShelf };
                Object.entries(remoteShelf).forEach(([bookId, remoteEntry]) => {
                    const localEntry = localShelf[bookId] && typeof localShelf[bookId] === 'object'
                        ? localShelf[bookId]
                        : {};
                    const safeRemoteEntry = remoteEntry && typeof remoteEntry === 'object'
                        ? remoteEntry
                        : {};
                    mergedShelf[bookId] = {
                        ...localEntry,
                        ...safeRemoteEntry,
                        ...(!safeRemoteEntry.bookData && localEntry.bookData
                            ? { bookData: localEntry.bookData }
                            : {})
                    };
                });
                localStorage.setItem(getLocalShelfKey(userId), JSON.stringify(mergedShelf));
                return mergedShelf;
            }
        } catch (error) {
            console.warn('Não foi possível carregar a estante do servidor; usando o cache local:', error);
        }

        return localShelf;
    }

    async function save(shelfMap) {
        const userId = getUserId();
        localStorage.setItem(getLocalShelfKey(userId), JSON.stringify(shelfMap));
        const database = userId ? getDatabase() : null;
        if (!database) return { synced: false };

        try {
            await database.ref(`usuarios/${userId}/minha_estante`).set(shelfMap);
            return { synced: true };
        } catch (error) {
            console.error('A estante foi salva localmente, mas não sincronizou com o servidor:', error);
            return { synced: false, error };
        }
    }

    async function addBook(book, status = 'adquirido') {
        if (!book || !book.id || !book.titulo) {
            throw new Error('Os dados do livro são inválidos.');
        }

        const shelf = await load();
        const id = String(book.id);
        const alreadySaved = Boolean(shelf[id]);
        shelf[id] = {
            ...(shelf[id] || {}),
            status: shelf[id]?.status || status,
            atualizado_em: Date.now(),
            bookData: book
        };
        const saveResult = await save(shelf);
        return { alreadySaved, ...saveResult };
    }

    window.PoefoShelf = { getUserId, load, save, addBook };
})(window);
