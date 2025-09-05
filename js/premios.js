// js/premios.js

/**
 * Carrega os prêmios disponíveis do arquivo JSON.
 * @returns {Promise<Array>} Uma promessa que resolve para a lista de prêmios.
 */
async function loadPremios() {
    try {
        const response = await fetch('data/premios.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error("Erro ao carregar prêmios:", error);
        return [];
    }
}

/**
 * Carrega e renderiza os prêmios na página.
 */
async function loadAndRenderAwards() {
    const premiosContainer = document.getElementById('premios-container');
    premiosContainer.innerHTML = ''; // Limpa prêmios anteriores

    const premios = await loadPremios();
    const user = getLoggedInUser();

    if (premios.length === 0) {
        premiosContainer.innerHTML = '<p class="message">Nenhum prêmio disponível no momento. Volte em breve!</p>';
        return;
    }

    premios.forEach(premio => {
        const premioCard = document.createElement('div');
        premioCard.className = 'card premio-card';

        const canRedeem = user && user.pontos >= premio.pontosNecessarios;
        const buttonText = canRedeem ? 'Resgatar' : `Pontos: ${premio.pontosNecessarios}`;
        const buttonClass = canRedeem ? 'btn-primary' : 'btn-secondary';
        const buttonDisabled = canRedeem ? '' : 'disabled';

        premioCard.innerHTML = `
            <img src="${premio.imagem}" alt="${premio.nome}">
            <h3>${premio.nome}</h3>
            <p>${premio.descricao}</p>
            <p class="premio-points"><strong>${premio.pontosNecessarios} Pontos</strong></p>
            <div class="card-actions">
                <button class="btn ${buttonClass} btn-resgatar" data-premio-id="${premio.id}" ${buttonDisabled}>${buttonText}</button>
            </div>
        `;
        premiosContainer.appendChild(premioCard);
    });

    // Adiciona event listeners para os botões de resgate
    document.querySelectorAll('.btn-resgatar').forEach(button => {
        button.addEventListener('click', handleAwardRedemption);
    });
}

/**
 * Lida com o resgate de um prêmio.
 * @param {Event} event - O evento de clique.
 */
async function handleAwardRedemption(event) {
    const user = getLoggedInUser();
    if (!user) {
        alert('Você precisa estar logado para resgatar prêmios.');
        window.location.href = 'login.html';
        return;
    }

    const premioId = parseInt(event.target.dataset.premioId);
    const premios = await loadPremios();
    const premio = premios.find(p => p.id === premioId);

    if (!premio) {
        alert('Prêmio não encontrado.');
        return;
    }

    if (user.pontos < premio.pontosNecessarios) {
        alert('Você não tem pontos suficientes para resgatar este prêmio.');
        return;
    }

    // Confirmação para evitar resgates acidentais
    if (!confirm(`Deseja realmente resgatar "${premio.nome}" por ${premio.pontosNecessarios} pontos?`)) {
        return;
    }

    user.pontos -= premio.pontosNecessarios;
    setLoggedInUser(user);
    updateHeaderUserInfo(); // Atualiza os pontos no cabeçalho

    alert(`Prêmio "${premio.nome}" resgatado com sucesso! Seus novos pontos: ${user.pontos}`);

    // Re-renderiza os prêmios para atualizar o estado dos botões
    loadAndRenderAwards();
}

// js/premios.js

/**
 * Carrega os prêmios disponíveis do arquivo JSON.
 * @returns {Promise<Array>} Uma promessa que resolve para a lista de prêmios.
 */
async function loadPremios() {
    try {
        const response = await fetch('data/premios.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error("Erro ao carregar prêmios:", error);
        return [];
    }
}

/**
 * Carrega e renderiza os prêmios na página.
 */
async function loadAndRenderAwards() {
    const premiosContainer = document.getElementById('premios-container');
    premiosContainer.innerHTML = ''; // Limpa prêmios anteriores

    const premios = await loadPremios();
    const user = getLoggedInUser();

    if (premios.length === 0) {
        premiosContainer.innerHTML = '<p class="message">Nenhum prêmio disponível no momento. Volte em breve!</p>';
        return;
    }

    premios.forEach(premio => {
        const premioCard = document.createElement('div');
        premioCard.className = 'card premio-card';

        // O botão só será desabilitado se o usuário NÃO tiver pontos suficientes
        const canRedeem = user && user.pontos >= premio.pontosNecessarios;
        const buttonText = canRedeem ? 'Resgatar' : `Pontos: ${premio.pontosNecessarios}`;
        const buttonClass = canRedeem ? 'btn-primary' : 'btn-secondary';
        const buttonDisabled = canRedeem ? '' : 'disabled';

        premioCard.innerHTML = `
            <img src="${premio.imagem}" alt="${premio.nome}">
            <h3>${premio.nome}</h3>
            <p>${premio.descricao}</p>
            <p class="premio-points"><strong>${premio.pontosNecessarios} Pontos</strong></p>
            <div class="card-actions">
                <button class="btn ${buttonClass} btn-resgatar" data-premio-id="${premio.id}" data-premio-name="${premio.nome}" ${buttonDisabled}>${buttonText}</button>
            </div>
        `;
        premiosContainer.appendChild(premioCard);
    });

    // Adiciona event listeners para os botões de resgate
    document.querySelectorAll('.btn-resgatar').forEach(button => {
        button.addEventListener('click', handleAwardRedemption);
    });
}

/**
 * Abre o modal com a mensagem de resgate.
 * @param {string} title - Título do modal (nome do prêmio).
 * @param {string} message - Mensagem a ser exibida no corpo do modal.
 */
function openModal(title, message) {
    const modal = document.getElementById('awardModal');
    document.getElementById('modal-award-title').textContent = title;
    document.getElementById('modal-award-message').textContent = message;
    modal.classList.add('is-active'); // Adiciona classe para exibir o modal

    // Fecha o modal ao clicar no botão "Fechar"
    document.getElementById('modal-close-btn').onclick = () => {
        modal.classList.remove('is-active');
    };

    // Fecha o modal ao clicar fora da área de conteúdo (overlay)
    modal.onclick = (event) => {
        if (event.target === modal) {
            modal.classList.remove('is-active');
        }
    };
}


/**
 * Lida com o resgate de um prêmio.
 * @param {Event} event - O evento de clique.
 */
async function handleAwardRedemption(event) {
    const user = getLoggedInUser();
    if (!user) {
        openModal('Acesso Negado', 'Você precisa estar logado para resgatar prêmios.');
        //alert('Você precisa estar logado para resgatar prêmios.'); // Substituído por modal
        window.location.href = 'login.html'; // Redireciona após o modal ser fechado
        return;
    }

    const premioId = parseInt(event.target.dataset.premioId);
    const premioName = event.target.dataset.premioName; // Pega o nome do prêmio para o modal
    const premios = await loadPremios();
    const premio = premios.find(p => p.id === premioId);

    if (!premio) {
        openModal('Erro', 'Prêmio não encontrado.');
        return;
    }

    if (user.pontos < premio.pontosNecessarios) {
        openModal('Pontos Insuficientes', `Você não tem pontos suficientes para resgatar o prêmio "${premio.nome}". Faltam ${premio.pontosNecessarios - user.pontos} pontos.`);
        return;
    }

    // Nenhuma confirmação via 'confirm' aqui, pois o modal será para a mensagem final.
    // Se você quiser uma confirmação ANTES de resgatar, teríamos que criar outro modal de confirmação.

    user.pontos -= premio.pontosNecessarios;
    setLoggedInUser(user); // Atualiza o currentUser no LocalStorage

    // Atualiza o usuário no array 'users' do LocalStorage
    let allUsers = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = allUsers.findIndex(u => u.email === user.email);
    if (userIndex !== -1) {
        allUsers[userIndex] = user;
        localStorage.setItem('users', JSON.stringify(allUsers));
    }

    updateHeaderUserInfo(); // Atualiza os pontos no cabeçalho

    // Abre o modal com a mensagem de sucesso
    openModal(premioName, `Prêmio "${premio.nome}" resgatado com sucesso! Seus novos pontos: ${user.pontos}`);

    // Não desabilita o botão do prêmio, conforme solicitado.
    // loadAndRenderAwards(); // Não precisa re-renderizar, os botões permanecem habilitados
}

// js/premios.js

/**
 * Carrega os prêmios disponíveis do arquivo JSON.
 * @returns {Promise<Array>} Uma promessa que resolve para a lista de prêmios.
 */
async function loadPremios() {
    try {
        const response = await fetch('data/premios.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error("Erro ao carregar prêmios:", error);
        return [];
    }
}

/**
 * Carrega e renderiza os prêmios na página.
 * Garante que os botões de resgate reflitam a pontuação do usuário e o status de 'liberado'.
 */
async function loadAndRenderAwards() {
    const premiosContainer = document.getElementById('premios-container');
    premiosContainer.innerHTML = ''; // Limpa prêmios anteriores

    const premios = await loadPremios();
    const user = getLoggedInUser(); // Função definida em auth.js

    if (premios.length === 0) {
        premiosContainer.innerHTML = '<p class="message">Nenhum prêmio disponível no momento. Volte em breve!</p>';
        return;
    }

    premios.forEach(premio => {
        const premioCard = document.createElement('div');
        premioCard.className = 'card premio-card';

        // Verifica se o usuário já liberou este prêmio
        const isAwardLiberado = user && user.premiosLiberados && user.premiosLiberados.includes(premio.id);

        let buttonContent = '';
        let buttonClass = '';
        let buttonDisabled = '';
        let buttonAction = ''; // Para diferenciar o tipo de ação (resgatar ou abrir)

        if (isAwardLiberado) {
            // Se o prêmio já foi liberado, mostrar "Aberto"
            buttonContent = 'Aberto!';
            buttonClass = 'btn-secondary'; // Pode ser uma cor diferente para indicar 'liberado'
            buttonDisabled = ''; // Não desabilita, permite abrir/ver novamente
            buttonAction = 'abrir'; // Nova ação para o clique
        } else {
            // Se não foi liberado, a lógica normal de resgate com pontos
            const canRedeem = user && user.pontos >= premio.pontosNecessarios;
            buttonContent = canRedeem ? 'Resgatar' : `Pontos: ${premio.pontosNecessarios}`;
            buttonClass = canRedeem ? 'btn-primary' : 'btn-secondary';
            buttonDisabled = canRedeem ? '' : 'disabled';
            buttonAction = 'resgatar'; // Ação de resgate
        }

        premioCard.innerHTML = `
            <img src="${premio.imagem}" alt="${premio.nome}">
            <h3>${premio.nome}</h3>
            <p>${premio.descricao}</p>
            <p class="premio-points"><strong>${premio.pontosNecessarios} Pontos</strong></p>
            <div class="card-actions">
                <button class="btn ${buttonClass} btn-premio-action" data-premio-id="${premio.id}" data-premio-name="${premio.nome}" data-action="${buttonAction}" ${buttonDisabled}>${buttonContent}</button>
            </div>
        `;
        premiosContainer.appendChild(premioCard);
    });

    // Adiciona event listeners para os botões de ação (resgatar ou abrir)
    document.querySelectorAll('.btn-premio-action').forEach(button => {
        button.addEventListener('click', handleAwardAction);
    });
}

/**
 * Abre o modal personalizado com as informações do prêmio resgatado ou mensagens de erro.
 * @param {string} title - Título que aparecerá no cabeçalho do modal.
 * @param {string} message - Texto principal a ser exibido no corpo do modal.
 * @param {boolean} [redirectOnClose=false] - Se true, redireciona para login.html ao fechar o modal.
 */
function openModal(title, message, redirectOnClose = false) {
    const modal = document.getElementById('awardModal');
    const modalCloseBtn = document.getElementById('modal-close-btn');

    document.getElementById('modal-award-title').textContent = title;
    document.getElementById('modal-award-message').textContent = message;

    // Remove quaisquer listeners de clique anteriores para evitar múltiplos redirecionamentos
    modalCloseBtn.onclick = null;
    modal.onclick = null;

    // Define o comportamento de fechamento do modal
    const closeModal = () => {
        modal.classList.remove('is-active'); // Oculta o modal
        if (redirectOnClose) {
            window.location.href = 'login.html'; // Redireciona se solicitado
        }
    };

    // Atribui o evento de clique ao botão "Fechar"
    modalCloseBtn.onclick = closeModal;

    // Fecha o modal ao clicar fora da área de conteúdo (overlay)
    modal.onclick = (event) => {
        if (event.target === modal) {
            closeModal();
        }
    };

    modal.classList.add('is-active'); // Torna o modal visível
}

/**
 * Lida com a ação do botão do prêmio (resgatar ou abrir).
 * @param {Event} event - O objeto do evento de clique.
 */
async function handleAwardAction(event) {
    const user = getLoggedInUser();
    const actionType = event.target.dataset.action;
    const premioId = parseInt(event.target.dataset.premioId);
    const premioName = event.target.dataset.premioName;
    const premios = await loadPremios();
    const premio = premios.find(p => p.id === premioId);

    if (!user) {
        openModal('Acesso Negado', 'Você precisa estar logado para interagir com os prêmios. Clique em "Fechar" para ser redirecionado(a) à página de Login.', true);
        return;
    }

    if (!premio) {
        openModal('Erro', 'Prêmio não encontrado. Por favor, tente novamente.');
        return;
    }

    if (actionType === 'resgatar') {
        // Lógica de resgate (ponto de entrada original)
        if (user.pontos < premio.pontosNecessarios) {
            openModal('Pontos Insuficientes', `Você não tem pontos suficientes para resgatar o prêmio "${premio.nome}". Faltam ${premio.pontosNecessarios - user.pontos} pontos.`);
            return;
        }

        user.pontos -= premio.pontosNecessarios;

        // Adiciona o ID do prêmio à lista de prêmios liberados do usuário
        user.premiosLiberados = user.premiosLiberados || [];
        if (!user.premiosLiberados.includes(premio.id)) {
            user.premiosLiberados.push(premio.id);
        }

        // Atualiza o usuário no LocalStorage (currentUser e array 'users')
        setLoggedInUser(user);
        let allUsers = JSON.parse(localStorage.getItem('users')) || [];
        const userIndex = allUsers.findIndex(u => u.email === user.email);
        if (userIndex !== -1) {
            allUsers[userIndex] = user;
            localStorage.setItem('users', JSON.stringify(allUsers));
        }

        updateHeaderUserInfo(); // Atualiza os pontos no cabeçalho

        openModal(premioName, `Parabéns! Você resgatou "${premio.nome}"! Agora ele está liberado para você! Seus novos pontos: ${user.pontos}.`);

        // Após resgatar, re-renderiza a lista de prêmios para atualizar o botão para "Aberto!"
        loadAndRenderAwards();

    } else if (actionType === 'abrir') {
        // Lógica para prêmios já liberados (abrir / ver detalhes)
        // Aqui você pode personalizar a mensagem ou até mesmo exibir um conteúdo mais detalhado do prêmio.
        openModal(`Prêmio: ${premio.nome}`, `Você já liberou este prêmio! Aqui estão os detalhes ou instruções para usá-lo: "${premio.descricao}"`);
        // Futuramente, você pode adicionar um link ou instruções mais complexas aqui.
    }
}
