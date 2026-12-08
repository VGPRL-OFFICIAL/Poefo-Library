document.addEventListener('DOMContentLoaded', () => {
    const form = document.getElementById('open-library-search-form');
    const queryInput = document.getElementById('open-library-query');
    const status = document.getElementById('open-library-status');
    const grid = document.getElementById('open-library-grid');
    const pageLabel = document.getElementById('open-library-page');
    const previousButton = document.getElementById('open-library-previous');
    const nextButton = document.getElementById('open-library-next');

    let currentQuery = new URLSearchParams(window.location.search).get('q') || '';
    let currentPage = 1;
    let latestRequest = 0;
    let totalBooks = 0;
    queryInput.value = currentQuery;

    async function loadPage(page) {
        const requestId = ++latestRequest;
        currentPage = page;
        status.textContent = 'Carregando até 200 livros...';
        previousButton.disabled = true;
        nextButton.disabled = true;

        try {
            const result = await window.PoefoOpenLibrary.searchBooks(currentQuery, currentPage);
            if (requestId !== latestRequest) return;

            totalBooks = result.total;
            window.PoefoOpenLibrary.renderBookGrid(result.books, grid);
            const pageCount = Math.max(1, Math.ceil(totalBooks / result.pageSize));
            status.textContent = `${result.books.length} livros nesta página · ${totalBooks.toLocaleString('pt-BR')} resultados`;
            pageLabel.textContent = `Página ${currentPage} de ${pageCount.toLocaleString('pt-BR')}`;
            previousButton.disabled = currentPage <= 1;
            nextButton.disabled = currentPage >= pageCount || result.books.length === 0;
        } catch (error) {
            if (requestId !== latestRequest) return;
            console.error('Não foi possível carregar o catálogo Open Library:', error);
            status.textContent = 'O catálogo Open Library não está disponível agora. Tente novamente em instantes.';
            grid.replaceChildren();
            pageLabel.textContent = '';
        }
    }

    form.addEventListener('submit', event => {
        event.preventDefault();
        currentQuery = queryInput.value.trim();
        currentPage = 1;
        loadPage(currentPage);
    });

    queryInput.addEventListener('keydown', event => {
        if (event.key === 'Enter') {
            event.preventDefault();
            form.requestSubmit();
        }
    });

    previousButton.addEventListener('click', () => {
        if (currentPage > 1) loadPage(currentPage - 1);
    });
    nextButton.addEventListener('click', () => loadPage(currentPage + 1));
    loadPage(currentPage);
});
