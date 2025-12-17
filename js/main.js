// Variáveis globais
let ordens = [];
let editandoId = null;
let filtroAtivo = null;

// Carregar dados ao iniciar
window.addEventListener('load', () => {
    const saved = localStorage.getItem('ordens-servico');
    if (saved) {
        ordens = JSON.parse(saved);
    } else {
        // Dados de exemplo
        ordens = [
            {
                id: 1,
                numero: 'OS-001',
                entrada: '2024-12-01',
                limite: '2024-12-10',
                cliente: 'João Silva',
                equipamento: 'Notebook Dell',
                defeito: 'Não liga, possível problema na fonte',
                status: 'em-reparo',
                prioridade: 'alta',
                tipo: 'eletronico'
            },
            // ... adicionar outros dados de exemplo
        ];
        salvarDados();
    }
    atualizarTudo();
    document.getElementById('os-entrada').valueAsDate = new Date();
});

// Salvar dados
function salvarDados() {
    localStorage.setItem('ordens-servico', JSON.stringify(ordens));
}

// Atualizar tudo
function atualizarTudo() {
    atualizarEstatisticas();
    renderizarDashboard();
    renderizarEletronicos();
    renderizarMotores();
    renderizarAtrasados();
    renderizarHistorico();
}

// Event Listeners
document.getElementById('form-os').addEventListener('submit', (e) => {
    e.preventDefault();

    const ordem = {
        id: editandoId || Date.now(),
        numero: document.getElementById('os-numero').value,
        entrada: document.getElementById('os-entrada').value,
        limite: document.getElementById('os-limite').value,
        cliente: document.getElementById('os-cliente').value,
        equipamento: document.getElementById('os-equipamento').value,
        defeito: document.getElementById('os-defeito').value,
        status: document.getElementById('os-status').value,
        prioridade: document.getElementById('os-prioridade').value,
        tipo: document.getElementById('os-tipo').value
    };

    if (editandoId) {
        const index = ordens.findIndex(o => o.id === editandoId);
        ordens[index] = ordem;
        editandoId = null;
    } else {
        ordens.push(ordem);
    }

    salvarDados();
    atualizarTudo();
    e.target.reset();
    alert('Ordem de serviço salva com sucesso!');
});