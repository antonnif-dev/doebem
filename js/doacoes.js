// js/doacoes.js

/**
 * Carrega os locais de doação do arquivo JSON.
 * @returns {Promise<Array>} Uma promessa que resolve para a lista de locais.
 */
async function loadLocaisDoacao() {
    try {
        const response = await fetch('data/locais.json');
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        return await response.json();
    } catch (error) {
        console.error("Erro ao carregar locais de doação:", error);
        return [];
    }
}

/**
 * Renderiza os cards de locais de doação para uma categoria específica e cidade do usuário.
 * @param {string} category - A categoria dos itens para filtrar os locais.
 */
async function renderLocaisDoacao(category) {
    const locaisContainer = document.getElementById('locais-doacao-container');
    locaisContainer.innerHTML = ''; // Limpa os locais anteriores

    const locais = await loadLocaisDoacao();
    const user = getLoggedInUser();

    if (!user) {
        locaisContainer.innerHTML = '<p class="message">Por favor, faça <a href="login.html">login ou cadastre-se</a> para ver locais de doação personalizados em sua cidade.</p>';
        return;
    }

    const userCity = user.cidade; // Pega a cidade do usuário logado

    const locaisFiltrados = locais.filter(local =>
        local.categorias.includes(category) &&
        local.cidade.toLowerCase() === userCity.toLowerCase() // Filtra pela cidade
    );

    if (locaisFiltrados.length === 0) {
        locaisContainer.innerHTML = `<p class="message">Nenhum local de doação encontrado para a categoria "${category}" na sua cidade (${userCity}) no momento.</p>`;
        return;
    }

    locaisFiltrados.forEach(local => {
        const localCard = document.createElement('div');
        localCard.className = 'card local-card';
        localCard.innerHTML = `
            <h3>${local.nome}</h3>
            <p><strong>Endereço:</strong> ${local.endereco}, ${local.cidade} - ${local.estado}</p>
            <p><strong>Horário:</strong> ${local.horario}</p>
            <div class="card-actions">
                <a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(local.endereco + ', ' + local.cidade + ', ' + local.estado)}" target="_blank" class="btn btn-secondary">Ver no mapa</a>
                ${user ? `<button class="btn btn-primary btn-doei" data-local-id="${local.id}" data-local-name="${local.nome}" data-item-category="${category}">Eu doei aqui</button>` : ''}
            </div>
        `;
        locaisContainer.appendChild(localCard);
    });

    // Adiciona event listeners para os botões "Eu doei aqui"
    document.querySelectorAll('.btn-doei').forEach(button => {
        button.addEventListener('click', handleDonation);
    });
}

/**
 * Lida com o clique no botão "Eu doei aqui", adicionando pontos e registrando a doação.
 * @param {Event} event - O evento de clique.
 */
function handleDonation(event) {
    const user = getLoggedInUser();
    if (!user) {
        alert('Você precisa estar logado para registrar uma doação.');
        window.location.href = 'login.html';
        return;
    }

    const localId = event.target.dataset.localId;
    const localName = event.target.dataset.localName;
    const itemCategory = event.target.dataset.itemCategory;

    // Simulação de pontos por doação (pode ser ajustado)
    const pontosGanhos = 10;

    user.pontos = (user.pontos || 0) + pontosGanhos;

    const novaDoacao = {
        id: Date.now(), // ID único para a doação
        local: localName,
        data: new Date().toLocaleDateString('pt-BR'),
        tipoItem: itemCategory,
        // Adiciona a cidade da doação ao histórico para referência
        cidade: user.cidade
    };

    user.historicoDoacoes = user.historicoDoacoes || [];
    user.historicoDoacoes.push(novaDoacao);

    // Atualiza o usuário no array 'users' do LocalStorage
    let allUsers = JSON.parse(localStorage.getItem('users')) || [];
    const userIndex = allUsers.findIndex(u => u.email === user.email);
    if (userIndex !== -1) {
        allUsers[userIndex] = user;
        localStorage.setItem('users', JSON.stringify(allUsers));
    }
    setLoggedInUser(user); // Atualiza também o currentUser

    alert(`Parabéns! Você ganhou ${pontosGanhos} pontos por doar em ${localName}!`);
    event.target.disabled = true; // Desabilita o botão para evitar cliques duplicados
    event.target.textContent = 'Doação Registrada!';
}

/**
 * Configura os botões de categoria para carregar os locais de doação.
 */
function setupCategoryButtons() {
    document.querySelectorAll('.category-btn').forEach(button => {
        button.addEventListener('click', (event) => {
            const category = event.target.dataset.category;
            renderLocaisDoacao(category);
        });
    });
}

/**
 * Exibe as informações do perfil do usuário e o histórico de doações.
 */
function displayUserProfile() {
    const user = getLoggedInUser();
    if (!user) {
        alert('Você precisa estar logado para ver seu perfil.');
        window.location.href = 'login.html';
        return;
    }

    document.getElementById('profile-name').textContent = user.nome;
    document.getElementById('profile-city').textContent = user.cidade;
    document.getElementById('profile-points').textContent = user.pontos;

    const progressBar = document.getElementById('points-progress-bar');
    const maxPointsForProgressBar = 100; // Exemplo: Considerar 100 pontos como 100% da barra
    const progressPercentage = Math.min((user.pontos / maxPointsForProgressBar) * 100, 100);
    progressBar.style.width = `${progressPercentage}%`;
    progressBar.textContent = `${user.pontos} Pontos`;


    const donationHistoryList = document.getElementById('donation-history');
    donationHistoryList.innerHTML = ''; // Limpa o histórico anterior

    if (user.historicoDoacoes && user.historicoDoacoes.length > 0) {
        user.historicoDoacoes.forEach(doacao => {
            const listItem = document.createElement('li');
            listItem.innerHTML = `
                <span>Local: <strong>${doacao.local}</strong></span>
                <span>Tipo: <strong>${doacao.tipoItem}</strong></span>
                <span>Data: ${doacao.data}</span>
                <span>Cidade: ${doacao.cidade}</span>
            `;
            donationHistoryList.appendChild(listItem);
        });
    } else {
        donationHistoryList.innerHTML = '<li>Nenhuma doação registrada ainda. Comece a doar e ganhe pontos!</li>';
    }
}

/**
 * Exibe as informações do perfil do usuário e o histórico de doações.
 */
function displayUserProfile() {
    const user = getLoggedInUser();
    if (!user) {
        // Redirecionamento já tratado pelo modal na página de prêmios
        // Para o perfil, podemos simplesmente limpar e avisar
        document.getElementById('profile-name').textContent = 'N/A';
        document.getElementById('profile-city').textContent = 'N/A';
        document.getElementById('profile-points').textContent = 'N/A';
        document.getElementById('points-progress-bar').style.width = '0%';
        document.getElementById('points-progress-bar').textContent = '0 Pontos';
        document.getElementById('donation-history').innerHTML = '<li>Nenhuma doação registrada. Faça login para ver seu histórico.</li>';
        document.getElementById('liberated-awards-list').innerHTML = '<li>Nenhum prêmio liberado. Faça login para ver seus prêmios.</li>';
        return;
    }

    document.getElementById('profile-name').textContent = user.nome;
    document.getElementById('profile-city').textContent = user.cidade;
    document.getElementById('profile-points').textContent = user.pontos;

    const progressBar = document.getElementById('points-progress-bar');
    const maxPointsForProgressBar = 100; // Exemplo: Considerar 100 pontos como 100% da barra
    const progressPercentage = Math.min((user.pontos / maxPointsForProgressBar) * 100, 100);
    progressBar.style.width = `${progressPercentage}%`;
    progressBar.textContent = `${user.pontos} Pontos`;

    const donationHistoryList = document.getElementById('donation-history');
    donationHistoryList.innerHTML = ''; // Limpa o histórico anterior

    if (user.historicoDoacoes && user.historicoDoacoes.length > 0) {
        user.historicoDoacoes.forEach(doacao => {
            const listItem = document.createElement('li');
            listItem.innerHTML = `
                <span>Local: <strong>${doacao.local}</strong></span>
                <span>Tipo: <strong>${doacao.tipoItem}</strong></span>
                <span>Data: ${doacao.data}</span>
                <span>Cidade: ${doacao.cidade}</span>
            `;
            donationHistoryList.appendChild(listItem);
        });
    } else {
        donationHistoryList.innerHTML = '<li>Nenhuma doação registrada ainda. Comece a doar e ganhe pontos!</li>';
    }
}

/**
 * Exibe a lista de prêmios liberados pelo usuário no perfil.
 */
async function displayLiberatedAwards() {
    const user = getLoggedInUser();
    const liberatedAwardsList = document.getElementById('liberated-awards-list');
    liberatedAwardsList.innerHTML = ''; // Limpa a lista anterior

    if (!user || !user.premiosLiberados || user.premiosLiberados.length === 0) {
        liberatedAwardsList.innerHTML = '<li>Você ainda não liberou nenhum prêmio. Resgate-os agora!</li>';
        return;
    }

    const allPremios = await loadPremios(); // Carrega todos os prêmios para obter detalhes

    user.premiosLiberados.forEach(premioId => {
        const premioDetalhe = allPremios.find(p => p.id === premioId);
        if (premioDetalhe) {
            const listItem = document.createElement('li');
            listItem.innerHTML = `
                <strong>${premioDetalhe.nome}</strong>: ${premioDetalhe.descricao}
            `;
            liberatedAwardsList.appendChild(listItem);
        }
    });
}
