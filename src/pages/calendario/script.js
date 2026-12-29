//CONSTANTES//
//ESTADOS
let dataAtual = new Date();
let diaSelecionado = null;
let compromissos = [];
let compromissoEditando = null;
//ESTADOS
window.inicializarCalendario = async () => {
  const mesAtual = document.getElementById("mesAtual");
  const diasCalendario = document.getElementById("diasCalendario");
  const btnMesAnterior = document.getElementById("mesAnterior");
  const btnProximoMes = document.getElementById("proximoMes");
  const dataSelecionada = document.getElementById("dataSelecionada");
  const formCompromisso = document.getElementById("formCompromisso");
  const tituloCompromisso = document.getElementById("tituloCompromisso");
  const horarioCompromisso = document.getElementById("horarioCompromisso");
  const listaCompromissos = document.getElementById("listaCompromissos");
  const btnCancelarEdicao = document.getElementById("btnCancelarEdicao");
  //CONSTANTES//

  //AÇÕES//
  const alterarMes = (quantidade) => {
    diaSelecionado = null;
    compromissoEditando = null;
    formCompromisso.reset();
    btnCancelarEdicao.hidden = true;
    renderizarCompromissos();
    atualizarDataSelecionada();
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

  formCompromisso.addEventListener("submit", async (event) => {
    event.preventDefault();

    if (diaSelecionado === null) {
      alert("Selecione uma data no calendário.");
      return;
    }

    const titulo = tituloCompromisso.value.trim();
    const horario = horarioCompromisso.value;

    if (!titulo || !horario) {
      alert("Preencha todos os campos.");
      return;
    }

    if (compromissoEditando !== null) {
      const compromisso = compromissos.find((item) => {
        return item.id === compromissoEditando;
      });

      if (compromisso) {
        await window.nexus.editarCompromisso(
          compromisso.id,
          titulo,
          horario,
          compromisso.data,
        );

        compromisso.titulo = titulo;
        compromisso.horario = horario;
      }

      compromissoEditando = null;
    } else {
      const ano = dataAtual.getFullYear();
      const mes = String(dataAtual.getMonth() + 1).padStart(2, "0");
      const dia = String(diaSelecionado).padStart(2, "0");

      const data = `${ano}-${mes}-${dia}`;
      const novoCompromisso = await window.nexus.cadastrarCompromisso(
        titulo,
        horario,
        data,
      );

      compromissos.push(novoCompromisso);
    }

    renderizarCompromissos();
    formCompromisso.reset();
    btnCancelarEdicao.hidden = true;
  });

  btnCancelarEdicao.addEventListener("click", () => {
    compromissoEditando = null;

    formCompromisso.reset();

    btnCancelarEdicao.hidden = true;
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
        renderizarCompromissos();
        atualizarDataSelecionada();
        renderizarDias();
      });

      diasCalendario.appendChild(elementoDia);
    }
  };
  atualizarMes();
  renderizarDias();

  const atualizarDataSelecionada = () => {
    if (diaSelecionado === null) {
      dataSelecionada.textContent = "Selecione um dia";
      return;
    }

    const data = new Date(
      dataAtual.getFullYear(),
      dataAtual.getMonth(),
      diaSelecionado,
    );

    dataSelecionada.textContent = data.toLocaleDateString("pt-BR", {
      weekday: "long",
      day: "numeric",
      month: "long",
      year: "numeric",
    });
  };
  atualizarDataSelecionada();

  const renderizarCompromissos = () => {
    listaCompromissos.innerHTML = "";

    if (diaSelecionado === null) {
      return;
    }

    const ano = dataAtual.getFullYear();
    const mes = String(dataAtual.getMonth() + 1).padStart(2, "0");
    const dia = String(diaSelecionado).padStart(2, "0");

    const data = `${ano}-${mes}-${dia}`;

    const compromissosDoDia = compromissos.filter((compromisso) => {
      return compromisso.data === data;
    });

    if (compromissosDoDia.length === 0) {
      const mensagem = document.createElement("li");
      mensagem.textContent = "Nenhum compromisso para este dia.";
      listaCompromissos.appendChild(mensagem);
      return;
    }

    compromissosDoDia.forEach((compromisso) => {
      const elemento = document.createElement("li");

      const texto = document.createElement("span");
      texto.textContent = `${compromisso.horario} - ${compromisso.titulo}`;

      const btnRemover = document.createElement("button");
      btnRemover.type = "button";
      btnRemover.textContent = "Remover";

      btnRemover.addEventListener("click", async () => {
        if (compromissoEditando === compromisso.id) {
          compromissoEditando = null;
          formCompromisso.reset();
          btnCancelarEdicao.hidden = true;
        }
        await window.nexus.removerCompromisso(compromisso.id);
        compromissos = compromissos.filter((item) => {
          return item.id !== compromisso.id;
        });

        renderizarCompromissos();
      });

      const btnEditar = document.createElement("button");
      btnEditar.type = "button";
      btnEditar.textContent = "Editar";

      btnEditar.addEventListener("click", () => {
        compromissoEditando = compromisso.id;
        btnCancelarEdicao.hidden = false;

        tituloCompromisso.value = compromisso.titulo;
        horarioCompromisso.value = compromisso.horario;

        tituloCompromisso.focus();
      });

      elemento.append(texto, btnEditar, btnRemover);
      listaCompromissos.appendChild(elemento);
    });
  };
  compromissos = await window.nexus.listarCompromissos();
  renderizarCompromissos();
  //FUNÇÕES//
};
