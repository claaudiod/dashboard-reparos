// js/exportacao.js

// Renderizar histórico
function renderizarHistorico() {
    aplicarFiltros();
}

// Aplicar filtros no histórico
function aplicarFiltros() {
    const periodo = document.getElementById('filtro-periodo')?.value || 'todos';
    const tipo = document.getElementById('filtro-tipo-hist')?.value || 'todos';
    const status = document.getElementById('filtro-status-hist')?.value || 'todos';

    let dados = ordens.slice();

    // Filtro de período
    if (periodo !== 'todos') {
        const hoje = new Date();
        const dataLimite = new Date();
        
        if (periodo === 'mes') {
            dataLimite.setMonth(hoje.getMonth() - 1);
        } else if (periodo === 'trimestre') {
            dataLimite.setMonth(hoje.getMonth() - 3);
        } else if (periodo === 'ano') {
            dataLimite.setFullYear(hoje.getFullYear() - 1);
        }

        dados = dados.filter(o => {
            const dataEntrada = new Date(o.entrada + 'T00:00:00');
            return dataEntrada >= dataLimite;
        });
    }

    // Filtro de tipo
    if (tipo !== 'todos') {
        dados = dados.filter(o => o.tipo === tipo);
    }

    // Filtro de status
    if (status !== 'todos') {
        dados = dados.filter(o => o.status === status);
    }

    // Atualizar estatísticas
    document.getElementById('hist-total').textContent = dados.length;
    document.getElementById('hist-eletronicos').textContent = dados.filter(o => o.tipo === 'eletronico').length;
    document.getElementById('hist-motores').textContent = dados.filter(o => o.tipo === 'motor').length;
    document.getElementById('hist-aprovados').textContent = dados.filter(o => o.status === 'aprovado').length;

    renderizarTabela(document.getElementById('historico-table'), dados.reverse());
}

// Exportar CSV
function exportarCSV() {
    const dados = ordens;
    let csv = 'Número OS,Tipo,Cliente,Equipamento,Defeito,Prioridade,Entrada,Limite,Status\n';
    
    dados.forEach(o => {
        csv += `"${o.numero}","${o.tipo}","${o.cliente}","${o.equipamento}","${o.defeito}","${o.prioridade}","${formatarData(o.entrada)}","${formatarData(o.limite)}","${o.status}"\n`;
    });

    baixarArquivo('historico-reparos.csv', csv, 'text/csv');
    alert('✅ CSV exportado com sucesso!');
}

// Exportar JSON
function exportarJSON() {
    const json = JSON.stringify(ordens, null, 2);
    baixarArquivo('historico-reparos.json', json, 'application/json');
    alert('✅ JSON exportado com sucesso!');
}

// Gerar relatório
function gerarRelatorio() {
    const total = ordens.length;
    const eletronicos = ordens.filter(o => o.tipo === 'eletronico').length;
    const motores = ordens.filter(o => o.tipo === 'motor').length;
    const aprovados = ordens.filter(o => o.status === 'aprovado').length;
    const emReparo = ordens.filter(o => o.status === 'em-reparo').length;
    const entrada = ordens.filter(o => o.status === 'entrada').length;
    const aguardando = ordens.filter(o => o.status === 'aguardando').length;
    const hoje = new Date().toISOString().split('T')[0];
    const atrasados = ordens.filter(o => o.limite < hoje && o.status !== 'aprovado').length;

    const relatorio = `
═══════════════════════════════════════════════════
        RELATÓRIO DE GESTÃO DE REPAROS
═══════════════════════════════════════════════════
Data: ${formatarData(hoje)}

📊 RESUMO GERAL
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Total de Ordens de Serviço: ${total}

📦 POR TIPO DE EQUIPAMENTO
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
💻 Eletrônicos: ${eletronicos} (${total > 0 ? ((eletronicos/total)*100).toFixed(1) : 0}%)
⚙️ Motores: ${motores} (${total > 0 ? ((motores/total)*100).toFixed(1) : 0}%)

📋 POR STATUS
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
📥 Deu Entrada: ${entrada}
⏳ Aguardando Aprovação: ${aguardando}
🔧 Em Reparo: ${emReparo}
✅ Aprovados: ${aprovados}
🚨 Atrasados: ${atrasados}

📈 INDICADORES
━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━
Taxa de Aprovação: ${total > 0 ? ((aprovados/total)*100).toFixed(1) : 0}%
Taxa de Atraso: ${total > 0 ? ((atrasados/total)*100).toFixed(1) : 0}%

═══════════════════════════════════════════════════
Gerado pelo Sistema de Gestão de Reparos
═══════════════════════════════════════════════════
    `;

    baixarArquivo('relatorio-reparos.txt', relatorio, 'text/plain');
    alert('✅ Relatório gerado com sucesso!');
}

// Função auxiliar para baixar arquivos
function baixarArquivo(nome, conteudo, tipo) {
    const blob = new Blob([conteudo], { type: tipo });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = nome;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}