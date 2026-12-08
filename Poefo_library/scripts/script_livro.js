// script_livro.js

// ----------------------------------------------------------------------
// Variáveis Globais (Usuário e Firebase)
// ----------------------------------------------------------------------
const db = window.db || null; 
const LIVROS_RTDB_PATH = 'livros'; 

// Variáveis de estado
let currentUserId = '-ID-ANONIMO-'; 
let currentUserName = 'Leitor Anônimo';
let currentUserPic = '../images/user_ic.png';
let currentBookId = null; 
let currentBookData = null; 
let isDataLoaded = false; 

// ----------------------------------------------------------------------
// FUNÇÕES DE UTILIDADE (Mantidas)
// ----------------------------------------------------------------------
function getBookData() {
    const sessionData = sessionStorage.getItem('selectedBook');
    return sessionData ? JSON.parse(sessionData) : null;
}

function getClassificationIconPath(classification) {
    const value = String(classification || '').trim();
    const match = value.match(/\d+/);
    const age = match ? match[0] : (/^livre$/i.test(value) ? '99' : '');
    return ['10', '12', '14', '16', '18', '99'].includes(age)
        ? `../images/classification_idication_${age}.png`
        : '';
}

function createBookInvitePayload(book) {
    const payload = {
        id: String(book.id),
        titulo: book.titulo || 'Livro',
        autor: book.autor || '',
        sinopse: book.sinopse || '',
        genero: book.genero || '',
        classificacao: book.classificacao || 'Livre',
        link_capa: book.link_capa || '',
        link_acesso: book.link_acesso || ''
    };
    if (book.origem === 'openlibrary') {
        Object.assign(payload, {
            origem: book.origem,
            fonte: book.fonte || 'Open Library',
            external_url: book.external_url || '',
            openlibrary_key: book.openlibrary_key || '',
            first_publish_year: book.first_publish_year || null,
            edition_count: book.edition_count || 0
        });
    }
    return payload;
}

function isDirectBookPdf(book) {
    if (window.PoefoOpenLibrary) {
        return window.PoefoOpenLibrary.isDirectPdfUrl(book.link_acesso);
    }
    try {
        const url = new URL(book.link_acesso);
        return (url.protocol === 'https:' || url.protocol === 'http:')
            && /\.pdf$/i.test(decodeURIComponent(url.pathname));
    } catch {
        return false;
    }
}

function getOpenLibraryUrl(book) {
    try {
        const url = new URL(book.external_url);
        return url.protocol === 'https:' && url.hostname === 'openlibrary.org' ? url.href : '';
    } catch {
        return '';
    }
}

function escapeBookHtml(value) {
    return String(value || '').replace(/[&<>"']/g, character => ({
        '&': '&amp;',
        '<': '&lt;',
        '>': '&gt;',
        '"': '&quot;',
        "'": '&#39;'
    }[character]));
}

const formatTimeAgo = (timestamp) => {
    if (typeof timestamp !== 'number' || timestamp > Date.now()) {
        return 'agora'; 
    }
    const diff = Date.now() - timestamp;
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(seconds / 60);
    const hours = Math.floor(minutes / 60);
    const days = Math.floor(hours / 24);

    if (days > 7) {
        return new Date(timestamp).toLocaleDateString('pt-BR');
    }
    if (days > 0) return `${days}d`;
    if (hours > 0) return `${hours}h`;
    if (minutes > 0) return `${minutes}m`;
    return `${seconds}s`;
};

// ----------------------------------------------------------------------
// FUNÇÕES DE COMENTÁRIOS (Envio e Exclusão)
// ----------------------------------------------------------------------

async function handleDeleteComment(bookId, commentId, commentElement) {
    if (!db || !bookId || !commentId) return alert("Erro: Dados de comentário ausentes.");

    if (commentElement.dataset.userId !== currentUserId) {
         alert("❌ Você não tem permissão para apagar este comentário, pois ele não pertence ao seu login atual.");
         return;
    }

    if (confirm("Tem certeza que deseja apagar este comentário?")) {
        const commentRef = db.ref(`book_comments/${bookId}/${commentId}`);
        try {
            await commentRef.remove();
        } catch (error) {
            console.error("Erro ao apagar comentário:", error);
            alert(`❌ Falha ao apagar o comentário. Erro: ${error.message}`);
        }
    }
}

function renderComment(comment, commentId, prepend = false) { 
    const commentList = document.getElementById('book-comments-list');
    if (!commentList) return;

    const commentItem = document.createElement('div');
    commentItem.classList.add('comment-item');
    commentItem.dataset.commentId = commentId; 
    commentItem.dataset.userId = comment.userId || '';

    const timeDisplay = formatTimeAgo(comment.timestamp);

    const avatar = document.createElement('img');
    avatar.src = comment.userProfilePic || '../images/user_ic.png';
    avatar.alt = '';
    avatar.className = 'avatar comment-avatar';
    avatar.addEventListener('error', () => {
        avatar.src = '../images/user_ic.png';
    }, { once: true });

    const content = document.createElement('div');
    content.className = 'comment-content-wrapper';
    const userName = document.createElement('span');
    userName.className = 'comment-user';
    userName.textContent = comment.userName || 'Leitor';
    const text = document.createElement('span');
    text.className = 'comment-text';
    text.textContent = comment.text || '';

    const actions = document.createElement('div');
    actions.className = 'comment-actions';
    const time = document.createElement('span');
    time.className = 'comment-time';
    time.textContent = timeDisplay;
    actions.appendChild(time);

    if (comment.userId === currentUserId) {
        const deleteButton = document.createElement('button');
        deleteButton.type = 'button';
        deleteButton.className = 'delete-icon';
        deleteButton.setAttribute('aria-label', 'Apagar comentário');
        deleteButton.innerHTML = '<i class="fas fa-trash-alt" aria-hidden="true"></i>';
        deleteButton.addEventListener('click', event => {
            event.stopPropagation();
            handleDeleteComment(currentBookId, commentId, commentItem);
        });
        actions.appendChild(deleteButton);
    }

    content.append(userName, text, actions);
    commentItem.append(avatar, content);

    if (prepend) {
        commentList.prepend(commentItem);
    } else {
        commentList.appendChild(commentItem);
    }
}

//  FUNÇÃO DE ENVIO COM VERIFICAÇÕES ROBUSTAS
async function handleComment(inputElement, bookId) {
    const commentText = inputElement.value.trim();
    if (!commentText) return alert("Por favor, digite um comentário.");

    //  VERIFICAÇÕES CRUCIAIS PARA ENVIO
    if (!db) return alert("❌ Erro: O serviço de Banco de Dados (Firebase) não está disponível.");
    if (!bookId) return alert("❌ Erro: O ID do livro não foi carregado. Tente recarregar a página.");
    
    if (currentUserId === '-ID-ANONIMO-') {
        alert("⚠️ Você precisa estar logado para comentar.");
        return;
    }

    const commentButton = document.querySelector('.bottom-bar .send-icon');
    if (commentButton) commentButton.disabled = true;
    
    // Aqui eu crio o nó book_comments quando ele ainda não existe.
    const commentRef = db.ref(`book_comments/${bookId}`).push();
    
    const newComment = {
        userId: currentUserId, 
        userName: currentUserName,
        userProfilePic: currentUserPic, 
        text: commentText,
        timestamp: firebase.database.ServerValue.TIMESTAMP 
    };

    try {
        await commentRef.set(newComment);
        inputElement.value = ''; 
    } catch (error) {
        console.error("Erro ao adicionar comentário:", error);
        // Esta mensagem de erro é a mais importante para debug!
        alert(`❌ Falha ao salvar o comentário. Isso pode ser um erro de conexão. Erro: ${error.message}`);
    } finally {
        if (commentButton) commentButton.disabled = false;
    }
}

function loadBookComments(bookId) {
    if (!db || !bookId) return;
    const commentsRef = db.ref(`book_comments/${bookId}`);
    const commentsList = document.getElementById('book-comments-list');
    const commentsCountElement = document.getElementById('comments-count');

    if (commentsList) commentsList.innerHTML = '';
    
    // Carrega comentários existentes e configura listeners em tempo real (child_added/removed)
    // ... (A lógica de loadBookComments deve ser mantida da resposta anterior) ...
     commentsRef.orderByChild('timestamp').once('value', snapshot => {
        let count = 0;
        const commentsArray = [];
        snapshot.forEach(childSnapshot => {
            const comment = childSnapshot.val();
            comment.commentId = childSnapshot.key;
            if (typeof comment.timestamp !== 'number') {
                comment.timestamp = Date.now(); 
            }
            commentsArray.push(comment);
        });

        commentsArray.sort((a, b) => b.timestamp - a.timestamp).forEach(comment => {
            renderComment(comment, comment.commentId);
            count++;
        });
        
        if (commentsCountElement) {
            commentsCountElement.textContent = count;
        }

        commentsRef.on('child_added', (data) => {
            const newCommentId = data.key; 
            if (commentsList.querySelector(`[data-comment-id="${newCommentId}"]`)) return;

            const newComment = data.val();
            renderComment(newComment, newCommentId, true); 
            const currentCount = parseInt(commentsCountElement.textContent) || 0;
            commentsCountElement.textContent = currentCount + 1;
        });
        
        commentsRef.on('child_removed', (data) => {
             const deletedCommentId = data.key;
             const commentElement = commentsList.querySelector(`.comment-item[data-comment-id="${deletedCommentId}"]`);
             
             if(commentElement) {
                 commentElement.remove();
                 
                 const currentCount = parseInt(commentsCountElement.textContent) || 0;
                 commentsCountElement.textContent = Math.max(0, currentCount - 1);
             }
        });
    });
}


// ----------------------------------------------------------------------
// FUNÇÕES DE RENDERIZAÇÃO E LISTENERS (Mantidas)
// ----------------------------------------------------------------------

async function loadBookDetails() {
    if (isDataLoaded) return;
    
    const bookSessionData = getBookData();
    const container = document.getElementById('book-details-container');

    if (!bookSessionData || !bookSessionData.id) {
        container.innerHTML = '<p style="color:red; padding:20px; text-align:center;">Erro ao carregar os dados do livro.</p>';
        return;
    }
    
    currentBookId = bookSessionData.id; 

    if (bookSessionData.origem === 'openlibrary' || String(bookSessionData.id).startsWith('openlibrary:')) {
        currentBookData = { ...bookSessionData, origem: 'openlibrary' };
        renderBookDetails(currentBookData);
        setupEventListeners(currentBookData);
        isDataLoaded = true;
        return;
    }

    if (!db) {
        container.innerHTML = '<p style="color:red; padding:20px; text-align:center;">Erro ao conectar ao Firebase.</p>';
        return;
    }

    const bookRef = db.ref(`${LIVROS_RTDB_PATH}/${currentBookId}`);
    
    try {
        const snapshot = await bookRef.once('value');
        const bookRTDB = snapshot.val();

        currentBookData = { ...bookSessionData, ...bookRTDB };
        
        renderBookDetails(currentBookData);
        setupEventListeners(currentBookData); 
        
        isDataLoaded = true;
        
    } catch (error) {
        console.error("Erro ao buscar detalhes do livro no RTDB:", error);
        container.innerHTML = `<p style="color:red; padding:20px; text-align:center;">Falha ao carregar dados dinâmicos do livro: ${error.message}</p>`;
    }
}

function renderBookDetails(book) {
    const container = document.getElementById('book-details-container');
    const coverUrl = escapeBookHtml(book.link_capa || 'https://via.placeholder.com/150x200?text=Capa+Ausente');
    const title = escapeBookHtml(book.titulo || 'Título Não Informado');
    const author = escapeBookHtml(book.autor || 'Autor Desconhecido');
    const sinopse = book.sinopse || 'Sem sinopse disponível.';
    const genero = escapeBookHtml(book.genero || 'Gênero Não Informado');
    const linkAcesso = book.link_acesso || '';
    const classificationValue = escapeBookHtml(book.classificacao || '');
    const classificationIconPath = getClassificationIconPath(classificationValue);
    const hasValidatedClassification = book.origem !== 'openlibrary'
        && Boolean(classificationValue)
        && Boolean(classificationIconPath);
    const isOpenLibraryBook = book.origem === 'openlibrary';
    const directPdf = isOpenLibraryBook && isDirectBookPdf(book);
    const externalUrl = isOpenLibraryBook ? getOpenLibraryUrl(book) : '';
    const readUrl = isOpenLibraryBook
        ? (directPdf ? book.link_acesso : externalUrl)
        : linkAcesso;
    const authorLine = `Autor: ${author}`;
    const classificationIndicator = hasValidatedClassification
        ? `<span class="book-classification-indicator" role="img"
                aria-label="Classificação indicativa: ${classificationValue}"
                title="Classificação indicativa: ${classificationValue}">
                <img src="${classificationIconPath}" alt="" class="classification-icon">
            </span>`
        : `<button id="classification-warning-button" class="book-action-icon book-classification-indicator book-classification-warning"
                type="button" aria-label="Classificação indicativa não verificada"
                aria-haspopup="dialog" aria-controls="classification-warning-dialog"
                title="Ver aviso sobre a classificação indicativa">
                <i class="fas fa-exclamation-triangle" aria-hidden="true"></i>
            </button>`;
    const classificationWarningDialog = hasValidatedClassification ? '' : `
        <dialog class="classification-warning-dialog" id="classification-warning-dialog"
            aria-labelledby="classification-warning-title" aria-describedby="classification-warning-message">
            <div class="classification-warning-content">
                <button class="classification-warning-close" id="classification-warning-close"
                    type="button" aria-label="Fechar aviso">
                    <i class="fas fa-times" aria-hidden="true"></i>
                </button>
                <span class="classification-warning-symbol" aria-hidden="true">
                    <i class="fas fa-exclamation-triangle"></i>
                </span>
                <h2 id="classification-warning-title">Classificação indicativa não verificada</h2>
                <p id="classification-warning-message">
                    Este título integra um acervo independente e sua classificação indicativa não foi validada com exatidão pela Poefo Library.
                    Recomendamos consultar fontes adicionais antes da leitura, especialmente para menores de idade.
                </p>
                <button class="classification-warning-confirm" id="classification-warning-confirm" type="button">Entendi</button>
            </div>
        </dialog>`;

    container.innerHTML = `
        <div class="main-content-header" style="--book-cover-url: url('${coverUrl}');">
            </div>

        <div class="book-details-section">
            <img src="${coverUrl}" class="book-cover-large" alt="Capa do Livro">
            <h1 class="book-title-detail">${title}</h1>
            <p class="book-author-detail">${authorLine}</p>
            <p class="book-metadata-tags">${genero}</p>
            ${isOpenLibraryBook ? '<p class="book-source-badge">📚 Open Library · Catálogo externo</p>' : ''}
        </div>

        <div class="read-button-container-central">
            <button id="ler-btn-main" class="ler-btn-main ${!readUrl ? 'disabled' : ''}" ${!readUrl ? 'disabled' : ''}>
                <i class="fas fa-book-open" aria-hidden="true"></i>
                ${isOpenLibraryBook && !directPdf ? 'Abrir Open Library' : 'Ler Livro'}
            </button>
            <div class="book-action-toolbar" role="group" aria-label="Ações do livro">
                ${classificationIndicator}
                <button id="add-book-shelf-btn" class="book-action-icon" type="button"
                    aria-label="Adicionar à estante" title="Adicionar à estante">
                    <i class="far fa-bookmark" aria-hidden="true"></i>
                </button>
                <button id="invite-publication-btn" class="book-action-icon" type="button"
                    aria-label="Convidar para ler" title="Convidar para ler">
                    <i class="fas fa-share-alt" aria-hidden="true"></i>
                </button>
                <button id="invite-contact-btn" class="book-action-icon" type="button"
                    aria-label="Convidar contato" title="Convidar contato">
                    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                        stroke-width="2" aria-hidden="true">
                        <path d="M21 11.5a8.38 8.38 0 0 1-9 8.5 9.6 9.6 0 0 1-4-.8L3 21l1.8-4.4A8.2 8.2 0 0 1 3 11.5a8.38 8.38 0 0 1 9-8.5 8.38 8.38 0 0 1 9 8.5Z"></path>
                    </svg>
                </button>
            </div>
        </div>

        <div class="book-section sinopse-section">
            <h3 class="section-title">Sinopse</h3>
            <p class="book-sinopse">${escapeBookHtml(sinopse)}</p>
        </div>

        <div class="book-section comments-section">
            <h3 class="section-title">Comentários (<span id="comments-count">0</span>)</h3>
            <div class="comment-list" id="book-comments-list"></div>
        </div>
        
        <div style="height: 70px;"></div>
        ${classificationWarningDialog}
    `;
}

function setupEventListeners(book) {
     if (!book) return;
     
    const lerBtnMain = document.getElementById('ler-btn-main');
    const externalUrl = book.origem === 'openlibrary' ? getOpenLibraryUrl(book) : '';
    if (lerBtnMain && externalUrl && !isDirectBookPdf(book)) {
        lerBtnMain.onclick = () => window.open(externalUrl, '_blank', 'noopener,noreferrer');
    } else if (lerBtnMain && book.link_acesso) {
        lerBtnMain.onclick = function() {
            sessionStorage.setItem('readerUrl', book.link_acesso);
            sessionStorage.setItem('readerBookId', String(book.id));
            window.location.href = '/leitor';
        };
    }

    const classificationDialog = document.getElementById('classification-warning-dialog');
    const closeClassificationDialog = () => classificationDialog?.close();
    document.getElementById('classification-warning-button')?.addEventListener('click', () => {
        classificationDialog?.showModal();
    });
    document.getElementById('classification-warning-close')?.addEventListener('click', closeClassificationDialog);
    document.getElementById('classification-warning-confirm')?.addEventListener('click', closeClassificationDialog);

    document.getElementById('add-book-shelf-btn')?.addEventListener('click', async event => {
        const button = event.currentTarget;
        if (!window.PoefoShelf) {
            alert('Não foi possível acessar a estante agora. Tente novamente.');
            return;
        }
        button.disabled = true;
        button.setAttribute('aria-label', 'Salvando na estante');
        button.title = 'Salvando na estante';
        button.innerHTML = '<i class="fas fa-spinner fa-spin" aria-hidden="true"></i>';
        try {
            const result = await window.PoefoShelf.addBook(book);
            const label = result.alreadySaved ? 'Este livro já está na estante' : 'Adicionado à estante';
            button.setAttribute('aria-label', label);
            button.title = label;
            button.innerHTML = '<i class="fas fa-bookmark" aria-hidden="true"></i>';
        } catch (error) {
            console.error('Não foi possível adicionar o livro à estante:', error);
            button.disabled = false;
            button.setAttribute('aria-label', 'Tentar adicionar à estante novamente');
            button.title = 'Tentar novamente';
            button.innerHTML = '<i class="far fa-bookmark" aria-hidden="true"></i>';
        }
    });

    document.getElementById('invite-publication-btn')?.addEventListener('click', () => {
        sessionStorage.setItem('pendingBookPublicationInvite', JSON.stringify(createBookInvitePayload(book)));
        window.location.href = '/publicar';
    });

    document.getElementById('invite-contact-btn')?.addEventListener('click', () => {
        sessionStorage.setItem('pendingBookChatInvite', JSON.stringify(createBookInvitePayload(book)));
        window.location.href = '/chat';
    });

    const commentInput = document.querySelector('.bottom-bar .search-input');
    const commentButton = document.querySelector('.bottom-bar .send-icon');
    if (commentInput) {
        commentInput.placeholder = "Adicione seu comentário sobre o livro..."; 
    }

    if (commentInput && commentButton && db) {
        commentButton.addEventListener('click', () => {
            handleComment(commentInput, currentBookId);
        });

        commentInput.addEventListener('keydown', (e) => {
            if (e.key === 'Enter') {
                e.preventDefault(); 
                handleComment(commentInput, currentBookId);
            }
        });
        
        loadBookComments(currentBookId);
    } else if (!db) {
         if (commentInput) commentInput.disabled = true;
         if (commentButton) commentButton.disabled = true;
         if (commentInput) commentInput.placeholder = "Comentários desativados: Conexão Firebase falhou.";
    }
}

// ----------------------------------------------------------------------
// LISTENER DE AUTENTICAÇÃO (MÉTODO SEGURO)
// ----------------------------------------------------------------------

document.addEventListener('DOMContentLoaded', function() {
    if (typeof firebase !== 'undefined' && typeof firebase.auth === 'function') {
        firebase.auth().onAuthStateChanged((user) => {
            if (user) {
                currentUserId = sessionStorage.getItem('currentUserId') || user.uid;
                currentUserName = sessionStorage.getItem('currentUserName') || user.displayName || 'Usuário Poefo';
                currentUserPic = sessionStorage.getItem('currentUserPic') || user.photoURL || '../images/user_ic.png';
            } else {
                currentUserId = sessionStorage.getItem('currentUserId') || '-ID-ANONIMO-';
                currentUserName = sessionStorage.getItem('currentUserName') || 'Leitor Anônimo';
                currentUserPic = sessionStorage.getItem('currentUserPic') || '../images/user_ic.png';
            }
            
            // Carrega o conteúdo principal APÓS definir o estado do usuário
            loadBookDetails();
        });
    } else {
        console.error("Firebase Auth SDK não carregado. O login não será verificado.");
        loadBookDetails(); 
    }
});