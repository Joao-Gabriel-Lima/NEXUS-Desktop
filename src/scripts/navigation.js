//CONSTANTES
const botoesNavegacao = document.querySelectorAll("[data-page]");
const conteudo = document.getElementById("conteudo");
//CONSTANTES//
//AÇÕES//

botoesNavegacao.forEach((botao) => {
  botao.addEventListener("click", () => {
    const pagina = botao.dataset.page;
    navegarPara(pagina);
  });
});
//AÇÕES//
//FUNÇÕES//
const navegarPara = async (pagina) => {
  conteudo.innerHTML = "";
  const resposta = await fetch(`src/pages/${pagina}/index.html`);
  const html = await resposta.text();
  conteudo.innerHTML = html;
  if (pagina === "tarefas") {
    window.inicializarTarefas();
  }
  if (pagina === "anotacoes") {
    window.inicializarAnotacoes();
  }
  if (pagina === "calendario") {
  window.inicializarCalendario();
  }
  if (pagina === "dashboard") {
  window.inicializarDashboard();
  }
  if (pagina === "habitos") {
  window.inicializarHabitos();
  }
};
//FUNÇÕES//
