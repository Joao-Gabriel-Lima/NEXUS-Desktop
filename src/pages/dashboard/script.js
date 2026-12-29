//ESTADOS//
let estatisticasTarefas = null;
//ESTADOS//
//CONSTANTES
window.inicializarDashboard = async () => {
const totalTarefas = document.getElementById("totalTarefas");
const tarefasPendentes = document.getElementById("tarefasPendentes");
const tarefasConcluidas = document.getElementById("tarefasConcluidas");
//CONSTANTES
estatisticasTarefas = await window.nexus.obterEstatisticasTarefas();
//AÇÕES//
totalTarefas.textContent = estatisticasTarefas.total;
tarefasPendentes.textContent = estatisticasTarefas.pendentes;
tarefasConcluidas.textContent = estatisticasTarefas.concluidas;
//AÇÕES//
};