import { initializeApp } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-app.js";
        import { getFirestore, onSnapshot, collection, query, serverTimestamp, setDoc, doc, deleteDoc, updateDoc, getDocs } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-firestore.js";
        import { getStorage, ref, uploadBytes, getDownloadURL, deleteObject } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-storage.js";
        import { getDatabase, ref as databaseRef, onValue, set, get, query as databaseQuery, orderByChild, equalTo } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-database.js";
        import { getAuth, onAuthStateChanged, signInWithEmailAndPassword, signInWithPopup, GoogleAuthProvider, signOut } from "https://www.gstatic.com/firebasejs/11.6.1/firebase-auth.js";

        // === CONFIGURAÇÃO DO FIREBASE (Suas Credenciais) ===
        const firebaseConfig = {
            apiKey: "AIzaSyDa373d5z6_VXUKPLTvXy5rYm7tNy0aSS0",
            authDomain: "captu-libraly.firebaseapp.com",
            databaseURL: "https://captu-libraly-default-rtdb.firebaseio.com",
            projectId: "captu-libraly",
            storageBucket: "captu-libraly.firebasestorage.app",
            messagingSenderId: "341104400887",
            appId: "1:341104400887:web:8304c9aa2855dd945236f2",
            measurementId: "G-7NM9CC35CX"
        };
        
        // Configurações do arquivo estático
        const STORAGE_FOLDER = "livros_json";
        const STORAGE_FILE_NAME = "livros.json";
        
        // URL BASE para o arquivo no Storage. Não usamos o token fixo para evitar cache/expiração.
        // O `alt=media` é essencial para baixar o conteúdo bruto
        const BASE_STATIC_JSON_URL = `https://firebasestorage.googleapis.com/v0/b/${firebaseConfig.storageBucket}/o/${STORAGE_FOLDER}%2F${STORAGE_FILE_NAME}?alt=media`; 
        
        const BOOKS_COLLECTION_PATH = "livros"; 

        // Variáveis de Estado
        let db;
        let storage; 
        let realtimeDb;
        let auth;
        let adminDataInitialized = false;
        let staticBooks = []; 
        let firestoreBooks = []; 
        let currentFeaturedBookId = '';
        let users = [];
        
        // DOM elements
        const feedbackMessageEl = document.getElementById('feedback-message');
        const bookListEl = document.getElementById('book-list');
        const bookFormEl = document.getElementById('book-form');
        const submitButtonEl = document.getElementById('submit-button');
        const loadingStatusEl = document.getElementById('loading-status');
        
        const formTitleEl = document.getElementById('form-title');
        const editBookIdEl = document.getElementById('edit-book-id');
        const cancelEditButtonEl = document.getElementById('cancel-edit-button');
        const capaStatusEl = document.getElementById('capa-status');
        const acessoStatusEl = document.getElementById('acesso-status');
        const acessoLinkEl = document.getElementById('acesso_link'); 
        const acessoFileEl = document.getElementById('acesso_file'); 
        const importFileEl = document.getElementById('import-file');
        const uploadListToStorageButtonEl = document.getElementById('upload-list-to-storage-button'); 
        const featuredBookSelectEl = document.getElementById('featured-book-select');
        const saveFeaturedBookButtonEl = document.getElementById('save-featured-book-button');
        const featuredBookStatusEl = document.getElementById('featured-book-status');
        const userSearchEl = document.getElementById('user-search');
        const userListEl = document.getElementById('user-list');
        const userControlStatusEl = document.getElementById('user-control-status');
        const adminPage = document.body.dataset.adminPage;
        const adminAuthGateEl = document.getElementById('admin-auth-gate');
        const adminAuthFeedbackEl = document.getElementById('admin-auth-feedback');
        const adminLoginFormEl = document.getElementById('admin-login-form');
        const adminGoogleLoginEl = document.getElementById('admin-google-login');
        const adminAppEl = document.getElementById('app');
        const adminSessionEmailEl = document.getElementById('admin-session-email');
        const adminSessionEl = document.getElementById('admin-session');
        const ADMIN_EMAILS = ['vitimpaiva44@gmail.com'];


        // === FUNÇÕES AUXILIARES E FIREBASE ===

        /**
         * Gera o próximo ID numérico sequencial.
         */
        async function getNextNumericId() {
            // IDs do Firestore (upload) + IDs da lista estática
            const allIds = [
                ...firestoreBooks.map(book => book.id),
                ...staticBooks.map(book => book.id)
            ];
            
            // Converte IDs de string para números para encontrar o máximo
            const ids = allIds.map(id => parseInt(id)).filter(id => !isNaN(id));
            const maxId = ids.length > 0 ? Math.max(...ids) : 0;
            return maxId + 1;
        }

        /**
         * Envia um arquivo para o Firebase Storage com um nome específico.
         */
        async function uploadFile(file, folder, fileNameWithoutExtension) {
            const fileExtension = file.name.split('.').pop();
            const fileName = `${fileNameWithoutExtension}.${fileExtension}`;
            
            const storageRef = ref(storage, `${folder}/${fileName}`);
            
            // Usando Content-Type correto para a capa e metadados para garantir o MIME-type no Storage
            const metadata = {
                contentType: file.type || 'application/octet-stream',
            };
            
            const snapshot = await uploadBytes(storageRef, file, metadata);
            return {
                url: await getDownloadURL(snapshot.ref),
                fileName: fileName
            };
        }

        /**
         * Combina e renderiza as listas estáticas e dinâmicas.
         */
        function renderBookList() {
            if (!bookListEl || !loadingStatusEl) return;

            // Garante que o ID do Firestore seja string para o mapeamento
            const firestoreBooksWithSource = firestoreBooks.map(book => ({ ...book, source: 'firestore', id: book.id.toString() }));
            
            // Garante que o ID do estático seja string para o mapeamento
            const staticBooksWithSource = staticBooks.map(book => ({ ...book, source: 'static', id: book.id.toString() }));

            const combinedBooks = [...staticBooksWithSource, ...firestoreBooksWithSource];
            combinedBooks.sort((a, b) => a.titulo.localeCompare(b.titulo));

            bookListEl.innerHTML = combinedBooks.map(createBookCard).join('');
            loadingStatusEl.classList.add('hidden');

            combinedBooks.forEach(book => {
                if (book.source === 'firestore') { 
                    const editButton = document.getElementById(`edit-${book.id}`);
                    const deleteButton = document.getElementById(`delete-${book.id}`);

                    if (editButton) editButton.addEventListener('click', () => startEdit(book.id));
                    if (deleteButton) deleteButton.addEventListener('click', () => deleteBook(book.id));
                }
            });
            
            const showJsonButton = document.getElementById('show-json-button');
            if (showJsonButton) {
                showJsonButton.textContent = `Mostrar JSON Completo dos Uploads (${firestoreBooks.length} livros)`;
            }

            if (combinedBooks.length === 0) {
                bookListEl.innerHTML = '<p class="empty-state">Nenhum livro cadastrado.</p>';
            }
        }

        function renderFeaturedBookOptions() {
            if (!featuredBookSelectEl || !saveFeaturedBookButtonEl || !featuredBookStatusEl) return;

            featuredBookSelectEl.replaceChildren();
            if (staticBooks.length === 0) {
                featuredBookSelectEl.add(new Option('Nenhum livro publicado disponível', ''));
                saveFeaturedBookButtonEl.disabled = true;
                featuredBookStatusEl.textContent = 'Carregue a lista publicada antes de definir um destaque.';
                return;
            }

            const publishedBooks = [...staticBooks].sort((a, b) => (a.titulo || '').localeCompare(b.titulo || ''));
            publishedBooks.forEach(book => {
                const id = String(book.id);
                featuredBookSelectEl.add(new Option(`${book.titulo || 'Sem título'} — ${book.autor || 'Autor desconhecido'}`, id));
            });

            const selectedBook = publishedBooks.find(book => String(book.id) === currentFeaturedBookId) || publishedBooks[0];
            currentFeaturedBookId = String(selectedBook.id);
            featuredBookSelectEl.value = currentFeaturedBookId;
            saveFeaturedBookButtonEl.disabled = false;
            featuredBookStatusEl.textContent = `Destaque atual: ${selectedBook.titulo || 'Sem título'}.`;
        }

        function listenForFeaturedBook() {
            onValue(databaseRef(realtimeDb, 'configuracoes/livroDestaqueId'), (snapshot) => {
                currentFeaturedBookId = snapshot.val() == null ? '' : String(snapshot.val());
                renderFeaturedBookOptions();
            }, (error) => {
                console.error('Erro ao carregar o livro em destaque:', error);
                if (featuredBookStatusEl) {
                    featuredBookStatusEl.textContent = `Não foi possível carregar o destaque: ${error.message}`;
                }
            });
        }

        async function saveFeaturedBook() {
            const bookId = featuredBookSelectEl.value;
            const selectedBook = staticBooks.find(book => String(book.id) === bookId);
            if (!selectedBook) {
                featuredBookStatusEl.textContent = 'Selecione um livro publicado válido.';
                return;
            }

            saveFeaturedBookButtonEl.disabled = true;
            try {
                await set(databaseRef(realtimeDb, 'configuracoes/livroDestaqueId'), bookId);
                currentFeaturedBookId = bookId;
                featuredBookStatusEl.textContent = `Destaque atualizado: ${selectedBook.titulo}.`;
            } catch (error) {
                console.error('Erro ao salvar o livro em destaque:', error);
                const permissionDenied = error?.code === 'PERMISSION_DENIED'
                    || error?.code === 'permission-denied'
                    || /permission_denied/i.test(String(error?.message || ''));
                featuredBookStatusEl.textContent = permissionDenied
                    ? 'A gravação foi bloqueada pelas regras do Realtime Database. Abra “Como liberar a permissão de destaque” e publique a regra indicada.'
                    : `Não foi possível salvar o destaque: ${error.message}`;
            } finally {
                saveFeaturedBookButtonEl.disabled = false;
            }
        }

        function renderUsers() {
            if (!userSearchEl || !userListEl) return;

            const search = userSearchEl.value.trim().toLocaleLowerCase();
            const filteredUsers = users
                .filter(user => [user.name, user.email, user.id].some(value => String(value || '').toLocaleLowerCase().includes(search)))
                .sort((a, b) => a.name.localeCompare(b.name));

            userListEl.replaceChildren();
            if (filteredUsers.length === 0) {
                userListEl.textContent = users.length ? 'Nenhum usuário corresponde à pesquisa.' : 'Nenhum usuário cadastrado.';
                return;
            }

            filteredUsers.forEach(user => {
                const row = document.createElement('div');
                row.className = 'user-row';

                const details = document.createElement('div');
                details.className = 'user-details';
                const name = document.createElement('p');
                name.className = 'user-name';
                name.textContent = user.name;
                const secondary = document.createElement('p');
                secondary.className = 'user-secondary';
                secondary.textContent = [user.email, `ID: ${user.id}`].filter(Boolean).join(' · ');
                details.append(name, secondary);

                const button = document.createElement('button');
                button.type = 'button';
                button.className = user.blocked ? 'user-action is-unblock' : 'user-action is-block';
                button.textContent = user.blocked ? 'Desbloquear' : 'Bloquear';
                button.addEventListener('click', () => toggleUserBlock(user));

                row.append(details, button);
                userListEl.append(row);
            });
        }

        function listenForUsers() {
            onValue(databaseRef(realtimeDb, 'usuarios'), (snapshot) => {
                const userData = snapshot.val() || {};
                users = Object.entries(userData)
                    .filter(([, user]) => user && typeof user === 'object')
                    .map(([id, user]) => ({
                        id,
                        name: String(user.nome_usuario || user.nome_completo || 'Usuário sem nome'),
                        email: String(user.email || ''),
                        blocked: user.bloqueado === true
                    }));
                userControlStatusEl.textContent = `${users.length} usuário(s) cadastrado(s).`;
                renderUsers();
            }, (error) => {
                console.error('Erro ao carregar usuários:', error);
                if (userControlStatusEl) {
                    userControlStatusEl.textContent = `Não foi possível carregar os usuários: ${error.message}`;
                }
            });
        }

        async function toggleUserBlock(user) {
            const action = user.blocked ? 'desbloquear' : 'bloquear';
            if (!confirm(`Tem certeza que deseja ${action} o usuário "${user.name}"?`)) return;

            userControlStatusEl.textContent = `${user.blocked ? 'Desbloqueando' : 'Bloqueando'} ${user.name}...`;
            try {
                await set(databaseRef(realtimeDb, `usuarios/${user.id}/bloqueado`), !user.blocked);
                userControlStatusEl.textContent = `Usuário ${user.blocked ? 'desbloqueado' : 'bloqueado'} com sucesso.`;
            } catch (error) {
                console.error(`Erro ao ${action} usuário:`, error);
                userControlStatusEl.textContent = `Não foi possível ${action} o usuário: ${error.message}`;
            }
        }
        
        /**
         * Renderiza o cartão do livro.
         */
        function createBookCard(book) {
            const coverUrl = book.link_capa || 'https://placehold.co/150x225/e0e0e0/333?text=Sem+Capa';
            
            const actions = book.source === 'firestore' ? `
                <div class="book-actions">
                    <button type="button" id="edit-${book.id}" class="book-edit">
                        Editar
                    </button>
                    <button type="button" id="delete-${book.id}" class="book-delete">
                        Excluir
                    </button>
                </div>
            ` : `<p class="book-static-note">Dados estáticos</p>`;


            return `
                <article class="book-card">
                    <div class="book-card-inner">
                        <div class="book-cover">
                            <img src="${coverUrl}" 
                                onerror="this.onerror=null;this.src='https://placehold.co/150x225/e0e0e0/333?text=Erro+Capa';"
                                alt="Capa de ${book.titulo}" 
                                class="book-cover-image"
                            >
                        </div>
                        <div class="book-info">
                            <span class="book-id">ID: ${book.id || 'N/A'}</span>
                            <h3 class="book-title" title="${book.titulo}">${book.titulo}</h3>
                            <p class="book-author" title="${book.autor}">Por: ${book.autor}</p>
                            
                            <div class="book-tags">
                                <span class="book-tag">Class: ${book.classificacao || 'N/A'}</span>
                                <span class="book-tag">${book.genero || 'N/A'}</span>
                                <span class="book-tag">Likes: ${book.likes || 0}</span>
                            </div>
                            
                            <p class="book-synopsis">
                                ${book.sinopse ? book.sinopse.substring(0, 100) + '...' : ''}
                            </p>
                            <a href="${book.link_acesso}" target="_blank" rel="noopener noreferrer" class="book-link">
                                Acessar Livro
                            </a>
                            ${actions}
                        </div>
                    </div>
                </article>
            `;
        }


        /**
         * Escuta em tempo real os livros adicionados pelo usuário no Firestore.
         */
        function listenForNewBooksInFirestore() {
            const booksCollectionRef = collection(db, BOOKS_COLLECTION_PATH);
            const q = query(booksCollectionRef);

            onSnapshot(q, (snapshot) => {
                firestoreBooks = [];
                snapshot.forEach(doc => {
                    const data = doc.data();
                    firestoreBooks.push({ id: doc.id, ...data }); 
                });

                renderBookList(); 
            }, (error) => {
                console.error("[Firestore] Erro ao buscar livros novos:", error);
                showFeedback(`Erro ao carregar uploads do usuário: ${error.message}. Verifique suas regras do Firestore.`, 'error');
            });
        }

        /**
         * Carrega a lista inicial.
         * Tenta usar o modo 'no-cors' como último recurso, se o ambiente local for o problema.
         */
        async function fetchStaticDataFromStorage() {
            try {
                // Adiciona um timestamp para FORÇAR o navegador a buscar a versão mais nova e evitar cache
                const uniqueUrl = `${BASE_STATIC_JSON_URL}&t=${Date.now()}`; 
                
                let response = await fetch(uniqueUrl); 
                
                if (!response.ok) {
                    // SE FALHAR (Pode ser CORS em ambiente local), tenta com 'no-cors'
                    // Nota: 'no-cors' impede que o JS leia o conteúdo, mas é um teste válido
                    // Caso o fetch falhe completamente, tentamos o modo padrão novamente
                    
                    try {
                        response = await fetch(uniqueUrl, { mode: 'no-cors' });
                        // Se o 'no-cors' passar, ainda não podemos ler o body. Voltamos ao fetch simples
                        response = await fetch(uniqueUrl);
                        if (!response.ok) throw new Error("Fallback failed to retrieve readable stream.");
                    } catch (e) {
                         // Se tudo falhar, tentamos a URL base simples
                        const fallbackUrl = `https://firebasestorage.googleapis.com/v0/b/${firebaseConfig.storageBucket}/o/${STORAGE_FOLDER}%2F${STORAGE_FILE_NAME}`;
                        response = await fetch(fallbackUrl);
                        if (!response.ok) throw new Error(`Final fallback failed.`);
                    }
                }
                
                // Tenta ler o JSON
                staticBooks = await response.json();
                
                // Validação mínima para garantir que os dados são um array
                if (!Array.isArray(staticBooks)) {
                    throw new Error("O arquivo livros.json não é uma lista (array) válida.");
                }

                renderBookList();
                renderFeaturedBookOptions();
                showFeedback(`Lista estática (${staticBooks.length} livros) carregada com sucesso.`, 'success');
                
            } catch (error) {
                console.error("[Storage] Erro ao buscar lista estática:", error);
                showFeedback(`Aviso: Não foi possível carregar a lista estática. Erro: ${error.message}. Por favor, verifique se o arquivo 'livros.json' existe na pasta 'livros_json' do seu Storage e **HOSPEDE A PÁGINA EM UM SERVIDOR WEB** (ou use Live Server) para evitar problemas de CORS.`, 'error');
                staticBooks = [];
                renderBookList();
                renderFeaturedBookOptions();
            }
        }
        
        /**
         * Função para Exportar o JSON completo dos dados do Firestore (ID como número).
         */
        function exportFirestoreJson() {
            // Mapeia os dados, garantindo que o 'id' seja um Number e removendo 'createdAt'
            const data = firestoreBooks.map(book => {
                const { createdAt, ...rest } = book;
                return { ...rest, id: Number(book.id) }; 
            });

            const jsonString = JSON.stringify(data, null, 2);
            const blob = new Blob([jsonString], { type: 'application/json' });
            const url = URL.createObjectURL(blob);
            
            const a = document.createElement('a');
            a.href = url;
            a.download = `livros_firestore_export_${Date.now()}.json`;
            document.body.appendChild(a);
            a.click();
            document.body.removeChild(a);
            URL.revokeObjectURL(url);
            showFeedback(`JSON de ${data.length} livros exportado com sucesso.`, 'success');
        }

        /**
         * Envia a lista atual (FirestoresBooks) como livros.json para o Storage (ID como número).
         * INCLUÍDO METADADOS DE CORS PARA TENTAR SOLUCIONAR O PROBLEMA.
         */
        async function uploadListToStorage() {
            if (!confirm("ATENÇÃO: Este processo irá sobrescrever o arquivo 'livros.json' no Storage com a lista atual do Firestore. A lista inicial será atualizada após o próximo carregamento. Continuar?")) {
                return;
            }

            uploadListToStorageButtonEl.disabled = true;
            uploadListToStorageButtonEl.textContent = "Processando Upload...";

            try {
                // 1. Prepara os dados para upload (garantindo que o 'id' seja Number e removendo 'createdAt')
                const dataToUpload = firestoreBooks.map(book => {
                    const { createdAt, ...rest } = book;
                    return { ...rest, id: Number(book.id) };
                });
                
                // 2. Converte para JSON e para Blob
                const jsonString = JSON.stringify(dataToUpload, null, 2);
                const jsonBlob = new Blob([jsonString], { type: 'application/json' });

                // 3. Define a referência no Storage
                const storagePath = `${STORAGE_FOLDER}/${STORAGE_FILE_NAME}`;
                const storageRef = ref(storage, storagePath);
                
                // Metadados para garantir que o Content-Type é JSON e, opcionalmente, configurar cabeçalhos CORS
                const metadata = {
                    contentType: 'application/json',
                    customMetadata: {
                        'Access-Control-Allow-Origin': '*' // Isso é um teste, mas o CORS real é feito no bucket
                    }
                };
                
                // 4. Faz o upload e sobrescreve o arquivo existente
                await uploadBytes(storageRef, jsonBlob, metadata);
                
                showFeedback(`Upload de '${STORAGE_FILE_NAME}' concluído. A nova lista estática será carregada!`, 'success');

                // Recarrega os dados estáticos imediatamente para refletir a mudança
                await fetchStaticDataFromStorage();

            } catch (error) {
                console.error("Erro ao enviar lista para o Storage:", error);
                showFeedback(`Erro ao enviar lista para o Storage: ${error.message}.`, 'error');
            } finally {
                uploadListToStorageButtonEl.disabled = false;
                uploadListToStorageButtonEl.textContent = "Enviar Lista para o Storage (livros.json) 🚨";
            }
        }
        
        /**
         * Deleta todos os documentos na coleção 'livros' do Firestore.
         */
        async function deleteAllFirestoreBooks() {
            showFeedback("Apagando todos os livros existentes no Firestore antes de importar...", 'info');
            
            const booksSnapshot = await getDocs(collection(db, BOOKS_COLLECTION_PATH));
            let deletedCount = 0;

            const deletePromises = [];
            booksSnapshot.forEach(docSnapshot => {
                deletePromises.push(deleteDoc(doc(db, BOOKS_COLLECTION_PATH, docSnapshot.id)));
                deletedCount++;
            });

            await Promise.all(deletePromises);
            
            firestoreBooks = []; 
            showFeedback(`${deletedCount} livros antigos foram apagados com sucesso.`, 'success');
        }

        /**
         * Função de Importação com Sobrescrita.
         */
        function importFirestoreJson(event) {
            const file = event.target.files[0];
            if (!file) {
                event.target.value = null; 
                return;
            }

            const reader = new FileReader();
            reader.onload = async (e) => {
                let jsonContent;
                let jsonString = e.target.result;
                
                if (typeof jsonString !== 'string') {
                    showFeedback("Erro ao ler o arquivo: O conteúdo não é uma string válida.", 'error');
                    return;
                }
                
                try {
                    jsonContent = JSON.parse(jsonString);

                    if (!Array.isArray(jsonContent)) {
                        throw new Error("O arquivo JSON deve ser um array de objetos (uma lista de livros).");
                    }

                    // 1. CONFIRMAÇÃO DE SOBRESCRITA
                    if (!confirm(`Você está prestes a importar ${jsonContent.length} livros. Isso irá APAGAR TODOS os livros existentes no Firestore antes de iniciar a importação. Continuar?`)) {
                        event.target.value = null; 
                        return;
                    }

                    // 2. DELETA TODOS OS LIVROS ANTERIORES
                    await deleteAllFirestoreBooks();

                    // Aqui eu importo os novos livros.
                    showFeedback(`Iniciando importação de ${jsonContent.length} novos livros...`, 'info');
                    
                    let importCount = 0;
                    // O próximo ID sequencial é baseado nos IDs da lista estática, pois a do Firestore foi limpa
                    let nextSequentialId = await getNextNumericId(); 

                    for (let book of jsonContent) {
                        
                        let numericId;
                        
                        // Prioriza o ID numérico/string do JSON
                        if (book.id && book.id.toString().trim() !== '') { 
                            numericId = book.id.toString(); 
                            // Garante que o contador sequencial não seja menor que este ID
                            if (Number(numericId) >= nextSequentialId) {
                                nextSequentialId = Number(numericId) + 1;
                            }
                        } else {
                            // Se não houver ID, usa o sequencial
                            numericId = nextSequentialId.toString();
                            nextSequentialId++;
                        }
                        
                        const { id, ...dataToSave } = book;

                        await setDoc(doc(db, BOOKS_COLLECTION_PATH, numericId), {
                            ...dataToSave,
                            createdAt: dataToSave.createdAt || serverTimestamp() 
                        });
                        importCount++;
                    }

                    event.target.value = null; 
                    showFeedback(`Importação e Sobrescrita concluída! ${importCount} livros adicionados no Firestore.`, 'success');
                } catch (error) {
                    console.error("Erro na importação:", error);
                    showFeedback(`Erro ao importar JSON: ${error.message}. Certifique-se de que o arquivo está formatado corretamente.`, 'error');
                }
            };
            
            reader.onerror = (error) => {
                console.error("Erro do FileReader:", error);
                showFeedback("Erro na leitura do arquivo. Tente novamente.", 'error');
            };

            reader.readAsText(file);
        }

        /**
         * Função para exibir o JSON completo (ID como número na exibição).
         */
        function showFirestoreJson() {
            const firestoreJsonOutputEl = document.getElementById('firestore-json-output');
            const showJsonButton = document.getElementById('show-json-button');
            if (!firestoreJsonOutputEl || !showJsonButton) return;

            const preElement = firestoreJsonOutputEl.querySelector('pre');

            if (firestoreJsonOutputEl.classList.contains('hidden')) {
                const booksForDisplay = firestoreBooks.map(book => {
                    const { createdAt, ...rest } = book;
                    return { ...rest, id: Number(book.id) };
                });

                const jsonString = JSON.stringify(booksForDisplay, null, 2);
                preElement.textContent = jsonString;
                firestoreJsonOutputEl.classList.remove('hidden');
                showJsonButton.textContent = `Ocultar JSON Completo (${firestoreBooks.length} livros)`;
            } else {
                firestoreJsonOutputEl.classList.add('hidden');
                showJsonButton.textContent = `Mostrar JSON Completo dos Uploads (${firestoreBooks.length} livros)`;
            }
        }


        // =========================================================
        // === FUNÇÕES: EDIÇÃO E EXCLUSÃO (Sem alterações na lógica) ===
        // =========================================================

        function startEdit(bookId) {
            const bookToEdit = firestoreBooks.find(b => b.id === bookId);
            
            if (!bookToEdit) {
                showFeedback(`Livro com ID ${bookId} não encontrado.`, 'error');
                return;
            }

            document.getElementById('titulo').value = bookToEdit.titulo || '';
            document.getElementById('autor').value = bookToEdit.autor || '';
            document.getElementById('sinopse').value = bookToEdit.sinopse || '';
            document.getElementById('genero').value = bookToEdit.genero || '';
            document.getElementById('classificacao').value = bookToEdit.classificacao || '';
            document.getElementById('likes').value = bookToEdit.likes || 0;
            
            const isLink = bookToEdit.link_acesso && !bookToEdit.link_acesso.includes(firebaseConfig.storageBucket);
            acessoLinkEl.value = isLink ? bookToEdit.link_acesso : '';
            acessoFileEl.value = ''; 

            editBookIdEl.value = bookId;
            formTitleEl.textContent = `Editando Livro ID: ${bookId}`;
            submitButtonEl.textContent = 'Atualizar Livro';
            submitButtonEl.classList.add('is-editing');
            
            capaStatusEl.classList.remove('hidden');
            acessoStatusEl.classList.remove('hidden');
            cancelEditButtonEl.classList.remove('hidden');
            
            document.getElementById('upload-form-card').scrollIntoView({ behavior: 'smooth' });
            
            showFeedback(`Pronto para editar Livro ID ${bookId}. Altere os campos e clique em "Atualizar".`, 'info');
        }

        function cancelEdit() {
            bookFormEl.reset();
            editBookIdEl.value = '';
            formTitleEl.textContent = 'Cadastrar Novo Livro';
            submitButtonEl.textContent = 'Adicionar Livro';
            submitButtonEl.classList.remove('is-editing');
            
            capaStatusEl.classList.add('hidden');
            acessoStatusEl.classList.add('hidden');
            cancelEditButtonEl.classList.add('hidden');
            
            showFeedback('Modo de edição cancelado. Pronto para adicionar novos livros.', 'info');
        }
        
        if (cancelEditButtonEl) {
            cancelEditButtonEl.addEventListener('click', cancelEdit);
        }

        async function deleteBook(bookId) {
            if (!confirm(`Tem certeza que deseja EXCLUIR permanentemente o livro ID ${bookId}?`)) {
                return;
            }

            const bookToDelete = firestoreBooks.find(b => b.id === bookId);
            if (!bookToDelete) {
                showFeedback(`Erro ao excluir: Livro ID ${bookId} não encontrado.`, 'error');
                return;
            }

            showFeedback(`Excluindo livro ID ${bookId}...`, 'info');

            try {
                // Excluir Capa
                const coverRef = ref(storage, `capas/${bookId}`);
                await deleteObject(coverRef).catch(e => console.warn(`Capa não encontrada ou erro ao excluir: ${e.message}`));
                
                // Excluir Conteúdo SE for um link do Storage
                if (bookToDelete.link_acesso && bookToDelete.link_acesso.includes(firebaseConfig.storageBucket)) {
                    const accessRef = ref(storage, `conteudo/conteudo_${bookId}`);
                    await deleteObject(accessRef).catch(e => console.warn(`Conteúdo de Storage não encontrado ou erro ao excluir: ${e.message}`));
                }

                // Excluir Documento do Firestore
                await deleteDoc(doc(db, BOOKS_COLLECTION_PATH, bookId));

                showFeedback(`Livro ID ${bookId} excluído com sucesso (documento e arquivos relacionados).`, 'success');
            } catch (error) {
                console.error("Erro ao excluir livro:", error);
                showFeedback(`Erro ao excluir livro ID ${bookId}: ${error.message}.`, 'error');
            }
        }

        // =========================================================
        // === MANIPULAÇÃO DO FORMULÁRIO (Adicionar/Atualizar) ===
        // =========================================================

        if (bookFormEl) {
            bookFormEl.addEventListener('submit', async (e) => {
            e.preventDefault();
            document.getElementById('result-area').classList.add('hidden'); 

            const isEditing = !!editBookIdEl.value;
            // O ID é sempre gerado/obtido como string para o Firestore
            const bookId = isEditing ? editBookIdEl.value : (await getNextNumericId()).toString();
            
            const capaFile = document.getElementById('capa_file').files[0];
            const acessoFile = acessoFileEl.files[0];
            const acessoLink = acessoLinkEl.value.trim();

            if (!isEditing && !acessoFile && !acessoLink) {
                showFeedback('Para um **NOVO** livro, você deve fornecer o **Link Direto** ou fazer o **Upload do Arquivo de Conteúdo**.', 'error');
                return;
            }
            if (!isEditing && !capaFile) {
                showFeedback('Para um **NOVO** livro, o **Arquivo da Capa** é obrigatório.', 'error');
                return;
            }
            if (!isEditing && acessoFile && acessoLink) {
                 showFeedback('Escolha **apenas uma opção** para o Acesso ao Conteúdo: Link Direto OU Upload de Arquivo.', 'error');
                 return;
            }

            feedbackMessageEl.classList.add('hidden');
            
            submitButtonEl.disabled = true;
            submitButtonEl.textContent = isEditing ? `Atualizando Livro ${bookId}...` : `ID ${bookId}: Enviando Arquivos...`;
            
            try {
                let newBookData = {
                    id: bookId, // Mantido como string no objeto de dados antes de ser excluído para o Firestore
                    titulo: document.getElementById('titulo').value.trim(),
                    autor: document.getElementById('autor').value.trim(),
                    sinopse: document.getElementById('sinopse').value.trim(),
                    genero: document.getElementById('genero').value.trim(),
                    classificacao: document.getElementById('classificacao').value.trim(),
                    likes: document.getElementById('likes').value.trim(),
                    comentarios: `comentarios_livro_${bookId}`, 
                };

                // 1. UPLOAD DA CAPA
                if (capaFile) {
                    showFeedback(`1/3: Enviando Nova Capa (ID: ${bookId})...`, 'info');
                    const coverFileNameWithoutExt = `${bookId}`;
                    const coverUploadResult = await uploadFile(capaFile, 'capas', coverFileNameWithoutExt);
                    newBookData.link_capa = coverUploadResult.url;
                }

                // 2. TRATAMENTO DO LINK DE ACESSO
                if (acessoFile) {
                    submitButtonEl.textContent = '2/3: Enviando Novo Conteúdo...';
                    showFeedback('2/3: Enviando Novo Conteúdo...', 'info');
                    const accessFileNameWithoutExt = `conteudo_${bookId}`;
                    const accessUploadResult = await uploadFile(acessoFile, 'conteudo', accessFileNameWithoutExt);
                    newBookData.link_acesso = accessUploadResult.url;
                } else if (acessoLink) {
                    newBookData.link_acesso = acessoLink;
                }
                
                // 3. ATUALIZAÇÃO/CRIAÇÃO NO FIRESTORE
                submitButtonEl.textContent = '3/3: Salvando Dados...';
                
                const docRef = doc(db, BOOKS_COLLECTION_PATH, bookId);
                
                if (isEditing) {
                    delete newBookData.id; 
                    await updateDoc(docRef, newBookData);
                    showFeedback(`Livro ID ${bookId} atualizado com sucesso!`, 'success');
                    cancelEdit();
                } else {
                    newBookData.createdAt = serverTimestamp();
                    await setDoc(docRef, newBookData);
                    showFeedback(`Livro ${bookId} adicionado com sucesso!`, 'success');
                    bookFormEl.reset();
                }

                // 4. Exibe os resultados
                if (!isEditing) {
                    document.getElementById('uploaded-numeric-id').textContent = bookId;
                    document.getElementById('uploaded-cover-filename').textContent = newBookData.link_capa ? 'Novo link gerado' : 'Link antigo mantido'; 
                    const jsonToDisplay = {...newBookData, createdAt: "SERVER_TIMESTAMP_FIELD", id: Number(bookId)};
                    delete jsonToDisplay.createdAt; 
                    document.getElementById('saved-json').textContent = JSON.stringify(jsonToDisplay, null, 2);
                    document.getElementById('result-area').classList.remove('hidden');
                }
                
                showFirestoreJson();

            } catch (error) {
                console.error("Erro no Processo de Submissão:", error);
                showFeedback(`Erro ao processar: ${error.message}.`, 'error');
            } finally {
                submitButtonEl.disabled = false;
                submitButtonEl.textContent = isEditing ? 'Atualizar Livro' : 'Adicionar Livro';
            }
            });
        }


        /**
         * Inicializa o Firebase App.
         */
        async function initializeAdminData(app) {
            try {
                db = getFirestore(app);
                storage = getStorage(app); 
                realtimeDb = getDatabase(app);

                if (adminPage === 'books') {
                    await fetchStaticDataFromStorage();
                    listenForNewBooksInFirestore();
                } else if (adminPage === 'data') {
                    listenForNewBooksInFirestore();
                } else if (adminPage === 'featured') {
                    await fetchStaticDataFromStorage();
                    listenForFeaturedBook();
                } else if (adminPage === 'users') {
                    listenForUsers();
                }

                const showJsonButton = document.getElementById('show-json-button');
                const exportJsonButton = document.getElementById('export-json-button');
                if (showJsonButton) showJsonButton.addEventListener('click', showFirestoreJson);
                if (exportJsonButton) exportJsonButton.addEventListener('click', exportFirestoreJson);
                if (importFileEl) importFileEl.addEventListener('change', importFirestoreJson);
                if (uploadListToStorageButtonEl) {
                    uploadListToStorageButtonEl.addEventListener('click', uploadListToStorage);
                }
                if (saveFeaturedBookButtonEl) {
                    saveFeaturedBookButtonEl.addEventListener('click', saveFeaturedBook);
                }
                if (userSearchEl) userSearchEl.addEventListener('input', renderUsers);

                if (acessoLinkEl && acessoFileEl) {
                    acessoLinkEl.addEventListener('input', () => {
                        if (acessoLinkEl.value) acessoFileEl.value = '';
                    });
                    acessoFileEl.addEventListener('change', () => {
                        if (acessoFileEl.files.length > 0) acessoLinkEl.value = '';
                    });
                }

            } catch (error) {
                console.error("Erro na inicialização do Firebase:", error);
                showFeedback(`Erro Fatal na inicialização do Firebase: ${error.message}.`, 'error');
            }
        }

        async function initializeFirebase() {
            try {
                const app = initializeApp(firebaseConfig);
                auth = getAuth(app);
                realtimeDb = getDatabase(app);

                adminLoginFormEl.addEventListener('submit', async (event) => {
                    event.preventDefault();
                    const identifier = document.getElementById('admin-email').value.trim().toLowerCase();
                    const password = document.getElementById('admin-password').value;
                    adminAuthFeedbackEl.textContent = 'Verificando acesso...';
                    try {
                        let email = identifier;
                        if (!identifier.includes('@')) {
                            const profileSnapshot = await get(databaseQuery(
                                databaseRef(realtimeDb, 'usuarios'),
                                orderByChild('nome_usuario'),
                                equalTo(identifier)
                            ));
                            const profiles = profileSnapshot.val() || {};
                            email = Object.values(profiles)[0]?.email || '';
                        }
                        if (!email.includes('@')) throw new Error('Não encontramos um e-mail vinculado a essa conta.');
                        await signInWithEmailAndPassword(auth, email, password);
                    } catch (error) {
                        console.error('Erro ao entrar no painel:', error);
                        adminAuthFeedbackEl.textContent = `Não foi possível entrar: ${error.message}`;
                    }
                });

                adminGoogleLoginEl.addEventListener('click', async () => {
                    adminAuthFeedbackEl.textContent = 'Conectando com o Google...';
                    try {
                        await signInWithPopup(auth, new GoogleAuthProvider());
                    } catch (error) {
                        console.error('Erro no acesso Google ao painel:', error);
                        adminAuthFeedbackEl.textContent = `Não foi possível entrar com Google: ${error.message}`;
                    }
                });

                document.getElementById('admin-logout').addEventListener('click', () => signOut(auth));

                onAuthStateChanged(auth, async (user) => {
                    if (!user) {
                        adminAuthGateEl.hidden = false;
                        adminAppEl.hidden = true;
                        adminSessionEmailEl.textContent = '';
                        adminSessionEl.hidden = true;
                        return;
                    }

                    if (!ADMIN_EMAILS.includes(String(user.email || '').toLowerCase())) {
                        adminAuthFeedbackEl.textContent = 'Esta conta não tem acesso administrativo ao painel.';
                        await signOut(auth);
                        return;
                    }

                    adminAuthGateEl.hidden = true;
                    adminAppEl.hidden = false;
                    adminSessionEmailEl.textContent = user.email;
                    adminSessionEl.hidden = false;
                    if (!adminDataInitialized) {
                        adminDataInitialized = true;
                        await initializeAdminData(app);
                    }
                });
            } catch (error) {
                console.error('Erro ao inicializar autenticação do painel:', error);
                adminAuthFeedbackEl.textContent = `Não foi possível iniciar a autenticação: ${error.message}`;
            }
        }
        
        /**
         * Função de Feedback.
         */
        function showFeedback(message, type) {
            if (!feedbackMessageEl) {
                console[type === 'error' ? 'error' : 'info'](message);
                return;
            }
            feedbackMessageEl.textContent = message;
            const classList = ['hidden', 'bg-red-100', 'text-red-700', 'bg-green-100', 'text-green-700', 'bg-blue-100', 'text-blue-700'];
            feedbackMessageEl.classList.remove(...classList.map(c => String(c)));

            if (type === 'success') {
                feedbackMessageEl.classList.add('bg-green-100', 'text-green-700');
            } else if (type === 'error') {
                feedbackMessageEl.classList.add('bg-red-100', 'text-red-700');
            } else if (type === 'info') {
                feedbackMessageEl.classList.add('bg-blue-100', 'text-blue-700');
            }
            feedbackMessageEl.classList.remove('hidden');
        }


        initializeFirebase();
