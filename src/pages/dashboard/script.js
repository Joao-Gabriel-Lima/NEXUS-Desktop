//ESTADOS//
let estatisticasTarefas = null;
//ESTADOS//
//CONSTANTES
window.inicializarDashboard = async () => {
  estatisticasTarefas = await window.nexus.obterEstatisticasTarefas();
  const totalAnotacoes = await window.nexus.obterTotalAnotacoes();
  const proximosCompromissos = await window.nexus.listarProximosCompromissos();
  const totalTarefas = document.getElementById("totalTarefas");
  const tarefasPendentes = document.getElementById("tarefasPendentes");
  const tarefasConcluidas = document.getElementById("tarefasConcluidas");
  const elementoTotalAnotacoes = document.getElementById("totalAnotacoes");
  const listaProximosCompromissos = document.getElementById(
    "listaProximosCompromissos",
  );
  //CONSTANTES

  //AÇÕES//
  totalTarefas.textContent = estatisticasTarefas.total;
  tarefasPendentes.textContent = estatisticasTarefas.pendentes;
  tarefasConcluidas.textContent = estatisticasTarefas.concluidas;
  elementoTotalAnotacoes.textContent = totalAnotacoes.total;
  listaProximosCompromissos.innerHTML = "";

  if (proximosCompromissos.length === 0) {
    const mensagem = document.createElement("li");
    mensagem.textContent = "Nenhum compromisso próximo.";
    listaProximosCompromissos.appendChild(mensagem);
  } else {
    proximosCompromissos.forEach((compromisso) => {
      const item = document.createElement("li");

      item.textContent = `${compromisso.data} às ${compromisso.horario} — ${compromisso.titulo}`;

      listaProximosCompromissos.appendChild(item);
    });
  }
  //AÇÕES//
};
