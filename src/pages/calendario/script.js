//CONSTANTES//
//ESTADOS
let dataAtual = new Date();
let diaSelecionado = null;
//ESTADOS
window.inicializarCalendario = () => {
  const mesAtual = document.getElementById("mesAtual");
  const diasCalendario = document.getElementById("diasCalendario");
  const btnMesAnterior = document.getElementById("mesAnterior");
  const btnProximoMes = document.getElementById("proximoMes");
  //CONSTANTES//

  //AÇÕES//
  const alterarMes = (quantidade) => {
    diaSelecionado = null;
    dataAtual = new Date(
      dataAtual.getFullYear(),
      dataAtual.getMonth() + quantidade,
      1,
    );

    atualizarMes();
    renderizarDias();
  };
  btnMesAnterior.addEventListener("click", () => {
    alterarMes(-1);
  });

  btnProximoMes.addEventListener("click", () => {
    alterarMes(1);
  });
  //AÇÕES//

  //FUNÇÕES//
  const atualizarMes = () => {
    const nomeMes = dataAtual.toLocaleDateString("pt-BR", {
      month: "long",
      year: "numeric",
    });

    mesAtual.textContent = nomeMes;
  };
  const renderizarDias = () => {
    diasCalendario.innerHTML = "";

    const ano = dataAtual.getFullYear();
    const mes = dataAtual.getMonth();

    const primeiroDia = new Date(ano, mes, 1).getDay();
    const totalDias = new Date(ano, mes + 1, 0).getDate();
    const hoje = new Date();

    for (let i = 0; i < primeiroDia; i++) {
      const espaco = document.createElement("span");
      diasCalendario.appendChild(espaco);
    }

    for (let dia = 1; dia <= totalDias; dia++) {
      const elementoDia = document.createElement("button");

      elementoDia.textContent = dia;
      

      if (
        dia === hoje.getDate() &&
        mes === hoje.getMonth() &&
        ano === hoje.getFullYear()
      ) {
        elementoDia.classList.add("diaHoje");
      }

      if (diaSelecionado === dia) {
        elementoDia.classList.add("diaSelecionado");
      }

      elementoDia.addEventListener("click", () => {
        diaSelecionado = dia;
        renderizarDias();
      });

      diasCalendario.appendChild(elementoDia);
    }
  };
  atualizarMes();
  renderizarDias();
  //FUNÇÕES//
};
