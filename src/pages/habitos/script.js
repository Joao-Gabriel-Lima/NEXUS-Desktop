//CONSTANTES//

//ESTADOS//
let habitos = [];
let historicos = {};
let habitoEditando = null;
//ESTADOS//

window.inicializarHabitos = async () => {
  const btnNovoHabito = document.getElementById("btnNovoHabito");
  const areaHabito = document.getElementById("areaHabito");
  const tituloHabito = document.getElementById("tituloHabito");
  const descricaoHabito = document.getElementById("descricaoHabito");
  const frequenciaHabito = document.getElementById("frequenciaHabito");
  const areaDiasSemana = document.getElementById("areaDiasSemana");
  const addHabito = document.getElementById("addHabito");
  const listaHabitos = document.getElementById("listaHabitos");
  const contadorHabitos = document.getElementById("contadorHabitos");

  const diasSemana = areaDiasSemana.querySelectorAll('input[type="checkbox"]');

  // Elementos de edição criados pelo JavaScript
  const areaEdicao = document.createElement("div");
  areaEdicao.id = "areaEdicaoHabito";
  areaEdicao.style.display = "none";

  areaEdicao.innerHTML = `
    <h3>Editar hábito</h3>

    <input type="text" id="tituloEdicaoHabito" placeholder="Nome do hábito">

    <textarea id="descricaoEdicaoHabito" placeholder="Descrição"></textarea>

    <label for="frequenciaEdicaoHabito">Frequência:</label>

    <select id="frequenciaEdicaoHabito">
      <option value="diaria">Todos os dias</option>
      <option value="personalizada">Dias específicos</option>
    </select>

    <div id="diasEdicaoHabito" style="display: none">
      <p>Selecione os dias:</p>
      <label><input type="checkbox" value="0"> Domingo</label>
      <label><input type="checkbox" value="1"> Segunda</label>
      <label><input type="checkbox" value="2"> Terça</label>
      <label><input type="checkbox" value="3"> Quarta</label>
      <label><input type="checkbox" value="4"> Quinta</label>
      <label><input type="checkbox" value="5"> Sexta</label>
      <label><input type="checkbox" value="6"> Sábado</label>
    </div>

    <button id="salvarEdicaoHabito">Salvar alterações</button>
    <button id="cancelarEdicaoHabito">Cancelar</button>
  `;

  document.getElementById("paginaHabitos").appendChild(areaEdicao);

  const tituloEdicaoHabito = document.getElementById("tituloEdicaoHabito");
  const descricaoEdicaoHabito = document.getElementById(
    "descricaoEdicaoHabito",
  );
  const frequenciaEdicaoHabito = document.getElementById(
    "frequenciaEdicaoHabito",
  );
  const diasEdicaoHabito = document.getElementById("diasEdicaoHabito");
  const salvarEdicaoHabito = document.getElementById("salvarEdicaoHabito");
  const cancelarEdicaoHabito = document.getElementById("cancelarEdicaoHabito");

  const checkboxesEdicao = diasEdicaoHabito.querySelectorAll(
    'input[type="checkbox"]',
  );

  // Área do histórico
  const areaHistorico = document.createElement("div");
  areaHistorico.id = "areaHistoricoHabito";
  areaHistorico.style.display = "none";

  document.getElementById("paginaHabitos").appendChild(areaHistorico);

  //AÇÕES//

  btnNovoHabito.addEventListener("click", () => {
    areaHabito.style.display =
      getComputedStyle(areaHabito).display === "none" ? "block" : "none";
  });

  frequenciaHabito.addEventListener("change", () => {
    areaDiasSemana.style.display =
      frequenciaHabito.value === "personalizada" ? "block" : "none";
  });

  addHabito.addEventListener("click", async () => {
    const titulo = tituloHabito.value.trim();
    const descricao = descricaoHabito.value.trim();
    const frequencia = frequenciaHabito.value;
    const diasSelecionados = obterDiasSelecionados();

    if (titulo === "") {
      alert("Digite o nome do hábito.");
      return;
    }

    if (frequencia === "personalizada" && diasSelecionados.length === 0) {
      alert("Selecione pelo menos um dia da semana.");
      return;
    }

    try {
      await window.nexus.cadastrarHabito(
        titulo,
        descricao,
        frequencia,
        diasSelecionados,
      );

      tituloHabito.value = "";
      descricaoHabito.value = "";
      frequenciaHabito.value = "diaria";
      areaDiasSemana.style.display = "none";

      diasSemana.forEach((dia) => {
        dia.checked = false;
      });

      areaHabito.style.display = "none";

      await carregarHabitos();
    } catch (erro) {
      alert(erro.message);
    }
  });

  frequenciaEdicaoHabito.addEventListener("change", () => {
    diasEdicaoHabito.style.display =
      frequenciaEdicaoHabito.value === "personalizada" ? "block" : "none";
  });

  salvarEdicaoHabito.addEventListener("click", async () => {
    const titulo = tituloEdicaoHabito.value.trim();
    const descricao = descricaoEdicaoHabito.value.trim();
    const frequencia = frequenciaEdicaoHabito.value;
    const diasSelecionados = obterDiasEdicao();

    if (!habitoEditando) return;

    if (titulo === "") {
      alert("Digite o nome do hábito.");
      return;
    }

    if (frequencia === "personalizada" && diasSelecionados.length === 0) {
      alert("Selecione pelo menos um dia da semana.");
      return;
    }

    try {
      await window.nexus.editarHabito(
        habitoEditando,
        titulo,
        descricao,
        frequencia,
        diasSelecionados,
      );

      habitoEditando = null;
      areaEdicao.style.display = "none";

      await carregarHabitos();
    } catch (erro) {
      alert(erro.message);
    }
  });

  cancelarEdicaoHabito.addEventListener("click", () => {
    habitoEditando = null;
    areaEdicao.style.display = "none";
  });

  //AÇÕES//

  //FUNÇÕES//

  const obterDiasSelecionados = () => {
    return Array.from(diasSemana)
      .filter((dia) => dia.checked)
      .map((dia) => Number(dia.value));
  };

  const obterDiasEdicao = () => {
    return Array.from(checkboxesEdicao)
      .filter((dia) => dia.checked)
      .map((dia) => Number(dia.value));
  };

  const carregarHabitos = async () => {
    habitos = await window.nexus.listarHabitos();

    historicos = {};

    await Promise.all(
      habitos.map(async (habito) => {
        historicos[habito.id] = await window.nexus.listarHistoricoHabito(
          habito.id,
        );
      }),
    );

    renderizarHabitos();
  };

  const obterDataAtual = () => {
    const hoje = new Date();

    const ano = hoje.getFullYear();
    const mes = String(hoje.getMonth() + 1).padStart(2, "0");
    const dia = String(hoje.getDate()).padStart(2, "0");

    return `${ano}-${mes}-${dia}`;
  };

  const renderizarHabitos = () => {
    listaHabitos.innerHTML = "";

    habitos.forEach((habito) => {
      const li = document.createElement("li");

      const titulo = document.createElement("h3");
      titulo.textContent = habito.titulo;

      const descricao = document.createElement("p");
      descricao.textContent = habito.descricao || "Sem descrição.";

      const frequencia = document.createElement("p");
      frequencia.textContent =
        habito.frequencia === "diaria"
          ? "Todos os dias"
          : `Dias programados: ${formatarDias(habito.diasSemana)}`;

      const sequencia = document.createElement("p");
      sequencia.textContent = `${habito.sequencia} dias de sequência`;

      const historicoHabito = historicos[habito.id] || [];
      const concluidoHoje = historicoHabito.some(
        (registro) => registro.data === obterDataAtual(),
      );

      const btnConcluir = document.createElement("button");
      btnConcluir.textContent = concluidoHoje
        ? "Desmarcar conclusão"
        : "Concluir hoje";

      btnConcluir.addEventListener("click", async () => {
        try {
          if (concluidoHoje) {
            await window.nexus.desmarcarHabito(habito.id, obterDataAtual());
          } else {
            await window.nexus.marcarHabitoConcluido(
              habito.id,
              obterDataAtual(),
            );
          }

          await carregarHabitos();
        } catch (erro) {
          alert(erro.message);
        }
      });

      const btnEditar = document.createElement("button");
      btnEditar.textContent = "Editar";

      btnEditar.addEventListener("click", () => {
        abrirEdicao(habito);
      });

      const btnRemover = document.createElement("button");
      btnRemover.textContent = "Remover";

      btnRemover.addEventListener("click", async () => {
        const confirmar = confirm(
          `Deseja remover o hábito "${habito.titulo}"?`,
        );

        if (!confirmar) return;

        try {
          await window.nexus.removerHabito(habito.id);

          await carregarHabitos();
        } catch (erro) {
          alert(erro.message);
        }
      });

      const btnHistorico = document.createElement("button");
      btnHistorico.textContent = "Ver histórico";

      btnHistorico.addEventListener("click", () => {
        renderizarHistorico(habito);
      });

      li.appendChild(titulo);
      li.appendChild(descricao);
      li.appendChild(frequencia);
      li.appendChild(sequencia);
      li.appendChild(btnConcluir);
      li.appendChild(btnEditar);
      li.appendChild(btnRemover);
      li.appendChild(btnHistorico);

      listaHabitos.appendChild(li);
    });

    contadorHabitos.textContent = `Hábitos: ${habitos.length}`;
  };

  const abrirEdicao = (habito) => {
    habitoEditando = habito.id;

    tituloEdicaoHabito.value = habito.titulo;
    descricaoEdicaoHabito.value = habito.descricao || "";
    frequenciaEdicaoHabito.value = habito.frequencia;

    diasEdicaoHabito.style.display =
      habito.frequencia === "personalizada" ? "block" : "none";

    checkboxesEdicao.forEach((dia) => {
      dia.checked = habito.diasSemana.includes(Number(dia.value));
    });

    areaEdicao.style.display = "block";
    areaHistorico.style.display = "none";
  };

  const formatarDias = (dias) => {
    const nomesDias = [
      "Domingo",
      "Segunda",
      "Terça",
      "Quarta",
      "Quinta",
      "Sexta",
      "Sábado",
    ];

    return dias.map((dia) => nomesDias[dia]).join(", ");
  };

  const renderizarHistorico = (habito) => {
    areaHistorico.innerHTML = "";
    areaHistorico.style.display = "block";
    areaEdicao.style.display = "none";

    const titulo = document.createElement("h3");
    titulo.textContent = `Histórico: ${habito.titulo}`;

    const lista = document.createElement("ul");

    const registros = historicos[habito.id] || [];

    if (registros.length === 0) {
      const mensagem = document.createElement("p");
      mensagem.textContent = "Nenhuma conclusão registrada.";
      areaHistorico.appendChild(titulo);
      areaHistorico.appendChild(mensagem);
    } else {
      registros.forEach((registro) => {
        const item = document.createElement("li");

        const data = new Date(`${registro.data}T00:00:00`);

        item.textContent = data.toLocaleDateString("pt-BR");

        lista.appendChild(item);
      });

      areaHistorico.appendChild(titulo);
      areaHistorico.appendChild(lista);
    }

    const btnFechar = document.createElement("button");
    btnFechar.textContent = "Fechar histórico";

    btnFechar.addEventListener("click", () => {
      areaHistorico.style.display = "none";
    });

    areaHistorico.appendChild(btnFechar);
  };

  //FUNÇÕES//

  await carregarHabitos();
};
