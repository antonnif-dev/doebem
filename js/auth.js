// js/auth.js

/**
 * Recupera o usuário logado do LocalStorage.
 * @returns {object|null} O objeto do usuário ou null se não houver usuário logado.
 */
function getLoggedInUser() {
    const userString = localStorage.getItem('currentUser');
    return userString ? JSON.parse(userString) : null;
}

/**
 * Salva o usuário logado no LocalStorage.
 * @param {object} user - O objeto do usuário a ser salvo.
 */
function setLoggedInUser(user) {
    localStorage.setItem('currentUser', JSON.stringify(user));
}

/**
 * Atualiza o cabeçalho do site com as informações do usuário logado.
 * Exibe nome e pontos, ou os botões de login/cadastro.
 */
function updateHeaderUserInfo() {
    const user = getLoggedInUser();
    const userInfoDiv = document.getElementById('user-header-info');
    const navPerfil = document.getElementById('nav-perfil');
    const navLogin = document.getElementById('nav-login');

    if (user) {
        document.getElementById('header-user-name').textContent = user.nome;
        document.getElementById('header-user-points').textContent = user.pontos;
        userInfoDiv.style.display = 'flex'; // Exibe a div de informações do usuário
        navPerfil.style.display = 'block'; // Exibe o link "Meu Perfil"
        navLogin.style.display = 'none'; // Esconde o link "Entrar / Cadastrar"
    } else {
        userInfoDiv.style.display = 'none'; // Esconde a div de informações do usuário
        navPerfil.style.display = 'none'; // Esconde o link "Meu Perfil"
        navLogin.style.display = 'block'; // Exibe o link "Entrar / Cadastrar"
    }
}

/**
 * Alterna entre as abas de Cadastro e Login.
 */
function setupTabSwitching() {
    const tabButtons = document.querySelectorAll('.tab-button');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', () => {
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));

            button.classList.add('active');
            document.getElementById(`${button.dataset.tab}-tab`).classList.add('active');
        });
    });
}

/**
 * Configura o formulário de cadastro.
 * Salva o novo usuário no LocalStorage.
 */
function setupCadastroForm() {
    const cadastroForm = document.getElementById('cadastro-form');
    const cadastroMessage = document.getElementById('cadastro-message');

    if (cadastroForm) {
        cadastroForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const nome = document.getElementById('cadastro-nome').value;
            const email = document.getElementById('cadastro-email').value;
            // !!! ALTERAÇÃO AQUI: Pegando o valor do SELECT
            const cidade = document.getElementById('cadastro-cidade').value;
            const senha = document.getElementById('cadastro-senha').value;

            // Validação básica da seleção de cidade
            if (cidade === "") {
                cadastroMessage.textContent = 'Por favor, selecione sua cidade.';
                cadastroMessage.className = 'message error';
                return;
            }

            // Verifica se o email já está cadastrado
            const existingUsers = JSON.parse(localStorage.getItem('users')) || [];
            if (existingUsers.some(user => user.email === email)) {
                cadastroMessage.textContent = 'Este e-mail já está cadastrado. Por favor, faça login ou use outro e-mail.';
                cadastroMessage.className = 'message error';
                return;
            }

            const newUser = {
                nome: nome,
                email: email,
                cidade: cidade,
                senha: senha,
                pontos: 0,
                historicoDoacoes: []
            };

            existingUsers.push(newUser);
            localStorage.setItem('users', JSON.stringify(existingUsers));
            setLoggedInUser(newUser);

            cadastroMessage.textContent = `Bem-vindo(a), ${nome}! Seu cadastro foi realizado com sucesso.`;
            cadastroMessage.className = 'message success';

            updateHeaderUserInfo();
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 1500);
        });
    }
}

/**
 * Configura o formulário de login.
 * Autentica o usuário e o loga no sistema.
 */
function setupLoginForm() {
    const loginForm = document.getElementById('login-form');
    const loginMessage = document.getElementById('login-message');

    if (loginForm) {
        loginForm.addEventListener('submit', (event) => {
            event.preventDefault();
            const email = document.getElementById('login-email').value;
            const senha = document.getElementById('login-senha').value;

            const existingUsers = JSON.parse(localStorage.getItem('users')) || [];
            const user = existingUsers.find(u => u.email === email && u.senha === senha);

            if (user) {
                setLoggedInUser(user);
                loginMessage.textContent = `Bem-vindo(a) de volta, ${user.nome}!`;
                loginMessage.className = 'message success';

                updateHeaderUserInfo();
                setTimeout(() => {
                    window.location.href = 'index.html';
                }, 1500);
            } else {
                loginMessage.textContent = 'E-mail ou senha incorretos. Por favor, tente novamente.';
                loginMessage.className = 'message error';
            }
        });
    }
}

/**
 * Realiza o logout do usuário, limpando o LocalStorage (currentUser) e redirecionando.
 */
function logout() {
    localStorage.removeItem('currentUser');
    window.location.href = 'index.html';
}
