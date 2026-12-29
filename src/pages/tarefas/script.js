//CONSTANTES//
//ESTADOS
let tarefas = [];
let filtroAtual = "todas";
let tarefaEditando = null;
//ESTADOS
window.inicializarTarefas = async () => {
  const btnNovaTarefa = document.getElementById("btnNovaTarefa");
  const areaTarefa = document.getElementById("areaTarefa");
  const textoTarefa = document.querySelector("#textoTarefa");
  const listaTarefas = document.querySelector("#listaTarefas");
  const addTarefa = document.getElementById("addTarefa");
  const contadorTarefas = document.getElementById("contadorTarefas");
  const todas = document.getElementById("todas");
  const pendentes = document.getElementById("pendentes");
  const concluidas = document.getElementById("concluidas");
  const areaEdicao = document.getElementById("areaEdicao");
  const textoEdicao = document.getElementById("textoEdicao");
  const salvarEdicao = document.getElementById("salvarEdicao");
  const cancelarEdicao = document.getElementById("cancelarEdicao");

  //CONSTANTES//
  //---//
  //AÇÕES//
  btnNovaTarefa.addEventListener("click", () => {
    if (getComputedStyle(areaTarefa).display === "none") {
      areaTarefa.style.display = "block";
    } else {
      areaTarefa.style.display = "none";
    }
  });

  textoTarefa.addEventListener("keydown", (event) => {
    if (event.key === "Enter" && !event.shiftKey) {
      event.preventDefault();
      addTarefa.click();
    }
  });

  addTarefa.addEventListener("click", async () => {
    const texto = textoTarefa.value.trim();
    if (texto === "") {
      alert("Digite uma tarefa antes de adicionar!");
      return;
    }
    const tarefa = await window.nexus.cadastrarTarefa(texto);

    tarefas.push({
      ...tarefa,
      concluida: false,
    });

    textoTarefa.value = "";
    areaTarefa.style.display = "none";
    renderizarTarefas();
  });

  salvarEdicao.addEventListener("click", async () => {
    const novoTexto = textoEdicao.value.trim();
    if (novoTexto === "") {
      alert("O texto da tarefa não pode ficar vazio");
      return;
    }
    const tarefa = tarefas.find((item) => item.id === tarefaEditando);
    if (!tarefa) return;

    await window.nexus.editarTarefa(tarefa.id, novoTexto);
    tarefa.texto = novoTexto;
    tarefaEditando = null;
    textoEdicao.value = "";
    areaEdicao.style.display = "none";

    renderizarTarefas();
  });

  cancelarEdicao.addEventListener("click", () => {
    tarefaEditando = null;
    textoEdicao.value = "";
    areaEdicao.style.display = "none";
  });

  todas.addEventListener("click", () => {
    filtrarTarefas("todas");
  });

  pendentes.addEventListener("click", () => {
    filtrarTarefas("pendentes");
  });

  concluidas.addEventListener("click", () => {
    filtrarTarefas("concluidas");
  });
  //AÇÕES//
  //FUNÇÕES//
  const renderizarTarefas = () => {
    listaTarefas.innerHTML = "";

    tarefas.forEach((tarefa) => {
      const li = document.createElement("li");
      li.textContent = tarefa.texto;
      li.dataset.concluida = tarefa.concluida;

      const feito = document.createElement("input");
      feito.type = "checkbox";

      const btnRemover = document.createElement("button");
      btnRemover.textContent = "🗑";

      btnRemover.addEventListener("click", async () => {
        await window.nexus.removerTarefa(tarefa.id);
        tarefas = tarefas.filter((item) => item.id !== tarefa.id);
        renderizarTarefas();
      });
      const btnEditar = document.createElement("button");
      btnEditar.textContent = "✏️";

      btnEditar.addEventListener("click", () => {
        tarefaEditando = tarefa.id;
        textoEdicao.value = tarefa.texto;
        areaEdicao.style.display = "block";
      });

      feito.checked = tarefa.concluida;

      feito.addEventListener("change", async () => {
        const novoStatus = feito.checked;

        await window.nexus.atualizarStatusTarefa(tarefa.id, novoStatus ? 1 : 0);

        tarefa.concluida = Boolean(novoStatus);
        renderizarTarefas();
      });

      li.prepend(feito);
      li.appendChild(btnEditar);
      li.appendChild(btnRemover);
      listaTarefas.appendChild(li);
    });
    contadorTarefas.textContent = `Tarefas: ${tarefas.length}`;
    filtrarTarefas(filtroAtual);
  };

  const filtrarTarefas = (tipo) => {
    filtroAtual = tipo;
    const tarefas = Array.from(listaTarefas.children);
    tarefas.forEach((tarefa) => {
      if (tipo === "todas") {
        tarefa.style.display = "list-item";
      } else if (tipo === "concluidas") {
        tarefa.style.display =
          tarefa.dataset.concluida === "true" ? "list-item" : "none";
      } else if (tipo === "pendentes") {
        tarefa.style.display =
          tarefa.dataset.concluida === "false" ? "list-item" : "none";
      }
    });
  };
  tarefas = await window.nexus.listarTarefas();

  tarefas = tarefas.map((tarefa) => ({
    ...tarefa,
    concluida: Boolean(tarefa.concluida),
  }));

  renderizarTarefas();
};
//FUNÇÕES//
