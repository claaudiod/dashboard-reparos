// Navegação de abas
function switchTab(tabName) {
    document.querySelectorAll('.tab').forEach(t => t.classList.remove('active'));
    document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
    
    event.target.classList.add('active');
    document.getElementById(tabName).classList.add('active');
    
    atualizarTudo();
}

// Atualizar estatísticas
function atualizarEstatisticas() {
    const hoje = new Date().toISOString().split('T')[0];
    
    const entrada = ordens.filter(o => o.status === 'entrada').length;
    const aguardando = ordens.filter(o => o.status === 'aguardando').length;
    const emReparo = ordens.filter(o => o.status === 'em-reparo').length;
    const aprovado = ordens.filter(o => o.status === 'aprovado').length;
    const atrasado = ordens.filter(o => o.limite < hoje && o.status !== 'aprovado').length;
    const eletronicos = ordens.filter(o => o.tipo === 'eletronico').length;
    const motores = ordens.filter(o => o.tipo === 'motor').length;

    document.getElementById('stat-entrada').textContent = entrada;
    document.getElementById('stat-aguardando').textContent = aguardando;
    document.getElementById('stat-reparo').textContent = emReparo;
    document.getElementById('stat-aprovado').textContent = aprovado;
    document.getElementById('stat-atrasado').textContent = atrasado;
    document.getElementById('stat-eletronicos').textContent = eletronicos;
    document.getElementById('stat-motores').textContent = motores;
    document.getElementById('stat-todos').textContent = ordens.length;
}

// Funções auxiliares
function getPrioridadeBadge(prioridade) {
    const badges = {
        'alta': '<span class="badge badge-alta">🔴 Alta</span>',
        'media': '<span class="badge badge-media">🟡 Média</span>',
        'baixa': '<span class="badge badge-baixa">🟢 Baixa</span>'
    };
    return badges[prioridade] || prioridade;
}

function getTipoBadge(tipo) {
    const badges = {
        'eletronico': '<span class="badge badge-eletronico">💻 Eletrônico</span>',
        'motor': '<span class="badge badge-motor">⚙️ Motor</span>'
    };
    return badges[tipo] || tipo;
}

function getStatusBadge(status, limite) {
    const hoje = new Date().toISOString().split('T')[0];
    const atrasado = limite < hoje && status !== 'aprovado';

    if (atrasado) {
        return '<span class="badge badge-atrasado">🚨 ATRASADO</span>';
    }

    const badges = {
        'entrada': '<span class="badge badge-entrada">📥 Deu Entrada</span>',
        'aguardando': '<span class="badge badge-aguardando">⏳ Aguardando</span>',
        'em-reparo': '<span class="badge badge-em-reparo">🔧 Em Reparo</span>',
        'aprovado': '<span class="badge badge-aprovado">✅ Aprovado</span>'
    };
    return badges[status] || status;
}

function calcularDiasAtraso(dataLimite) {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    const limite = new Date(dataLimite + 'T00:00:00');
    
    if (hoje <= limite) return 0;
    
    const diferenca = hoje - limite;
    return Math.floor(diferenca / (1000 * 60 * 60 * 24));
}

function formatarData(data) {
    const d = new Date(data + 'T00:00:00');
    return d.toLocaleDateString('pt-BR');
}

// Renderização de tabelas
function renderizarTabela(container, dados) {
    if (dados.length === 0) {
        container.innerHTML = `
            <div class="empty-state">
                <svg fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M20 13V6a2 2 0 00-2-2H6a2 2 0 00-2 2v7m16 0v5a2 2 0 01-2 2H6a2 2 0 01-2-2v-5m16 0h-2.586a1 1 0 00-.707.293l-2.414 2.414a1 1 0 01-.707.293h-3.172a1 1 0 01-.707-.293l-2.414-2.414A1 1 0 006.586 13H4"></path>
                </svg>
                <h3>Nenhuma ordem de serviço encontrada</h3>
            </div>
        `;
        return;
    }

    let html = `
        <table>
            <thead>
                <tr>
                    <th>Nº OS</th>
                    <th>Tipo</th>
                    <th>Cliente</th>
                    <th>Equipamento</th>
                    <th>Prioridade</th>
                    <th>Entrada</th>
                    <th>Limite</th>
                    <th>Dias Atraso</th>
                    <th>Status</th>
                    <th>Ações</th>
                </tr>
            </thead>
            <tbody>
    `;

    dados.forEach(ordem => {
        const diasAtraso = calcularDiasAtraso(ordem.limite);
        const textoAtraso = diasAtraso > 0 && ordem.status !== 'aprovado' 
            ? `<span class="dias-atraso">${diasAtraso} dias</span>` 
            : '-';
        
        html += `
            <tr>
                <td><strong>${ordem.numero}</strong></td>
                <td>${getTipoBadge(ordem.tipo)}</td>
                <td>${ordem.cliente}</td>
                <td>${ordem.equipamento}</td>
                <td>${getPrioridadeBadge(ordem.prioridade)}</td>
                <td>${formatarData(ordem.entrada)}</td>
                <td>${formatarData(ordem.limite)}</td>
                <td>${textoAtraso}</td>
                <td>${getStatusBadge(ordem.status, ordem.limite)}</td>
                <td>
                    <div class="actions">
                        <button class="btn-small btn-edit" onclick="editarOS(${ordem.id})">✏️ Editar</button>
                        <button class="btn-small btn-delete" onclick="deletarOS(${ordem.id})">🗑️ Excluir</button>
                    </div>
                </td>
            </tr>
        `;
    });

    html += '</tbody></table>';
    container.innerHTML = html;
}

// Renderizar views específicas
function renderizarDashboard() {
    let dados = ordens.slice(-10).reverse();
    
    if (filtroAtivo) {
        const hoje = new Date().toISOString().split('T')[0];
        
        if (filtroAtivo === 'atrasado') {
            dados = ordens.filter(o => o.limite < hoje && o.status !== 'aprovado');
        } else if (filtroAtivo === 'eletronico' || filtroAtivo === 'motor') {
            dados = ordens.filter(o => o.tipo === filtroAtivo);
        } else if (filtroAtivo === 'todos') {
            dados = ordens.slice().reverse();
        } else {
            dados = ordens.filter(o => o.status === filtroAtivo);
        }
    }
    
    const titulos = {
        'entrada': 'Equipamentos que Deram Entrada',
        'aguardando': 'Equipamentos Aguardando Aprovação',
        'em-reparo': 'Equipamentos Em Reparo',
        'aprovado': 'Equipamentos Aprovados',
        'atrasado': 'Equipamentos Atrasados',
        'eletronico': 'Equipamentos Eletrônicos',
        'motor': 'Motores',
        'todos': 'Todas as Ordens de Serviço'
    };
    
    document.getElementById('titulo-resumo').textContent = 
        filtroAtivo ? titulos[filtroAtivo] : 'Resumo Recente';
    
    renderizarTabela(document.getElementById('dashboard-table'), dados);
}

function filtrarDashboard(filtro) {
    filtroAtivo = filtro;
    renderizarDashboard();
}

function renderizarLista() {
    renderizarTabela(document.getElementById('lista-table'), ordens.slice().reverse());
}

function renderizarEletronicos() {
    const eletronicos = ordens.filter(o => o.tipo === 'eletronico').reverse();
    renderizarTabela(document.getElementById('eletronicos-table'), eletronicos);
}

function renderizarMotores() {
    const motores = ordens.filter(o => o.tipo === 'motor').reverse();
    renderizarTabela(document.getElementById('motores-table'), motores);
}

function renderizarAtrasados() {
    const hoje = new Date().toISOString().split('T')[0];
    const atrasados = ordens.filter(o => o.limite < hoje && o.status !== 'aprovado');
    renderizarTabela(document.getElementById('atrasados-table'), atrasados);
}

// Editar e deletar
function editarOS(id) {
    const ordem = ordens.find(o => o.id === id);
    if (!ordem) return;

    editandoId = id;
    document.getElementById('os-numero').value = ordem.numero;
    document.getElementById('os-entrada').value = ordem.entrada;
    document.getElementById('os-limite').value = ordem.limite;
    document.getElementById('os-cliente').value = ordem.cliente;
    document.getElementById('os-equipamento').value = ordem.equipamento;
    document.getElementById('os-defeito').value = ordem.defeito;
    document.getElementById('os-status').value = ordem.status;
    document.getElementById('os-prioridade').value = ordem.prioridade;
    document.getElementById('os-tipo').value = ordem.tipo;

    switchTab('cadastro');
    document.querySelector('[onclick="switchTab(\'cadastro\')"]').click();
}

function deletarOS(id) {
    if (confirm('Tem certeza que deseja excluir esta OS?')) {
        ordens = ordens.filter(o => o.id !== id);
        salvarDados();
        atualizarTudo();
    }
}