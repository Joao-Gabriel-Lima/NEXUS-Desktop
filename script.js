//CONSTANTES//
let tarefas = [];
const btnNovaTarefa = document.getElementById("btnNovaTarefa");
const areaTarefa = document.getElementById("areaTarefa");
const textoTarefa = document.querySelector("#textoTarefa");
const listaTarefas = document.querySelector("#listaTarefas");
const addTarefa = document.getElementById("addTarefa");
const contadorTarefas = document.getElementById("contadorTarefas");
const todas = document.getElementById("todas");
const pendentes = document.getElementById("pendentes");
const concluidas = document.getElementById("concluidas");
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

addTarefa.addEventListener("click", () => {
  const texto = textoTarefa.value.trim();
  if (texto === "") {
    alert("Digite uma tarefa antes de adicionar!");
    return;
  }
  const tarefa = {
    id: Date.now(),
    texto: texto,
    concluida: false,
  };

  tarefas.push(tarefa);
  textoTarefa.value = "";
  areaTarefa.style.display = "none";
  renderizarTarefas();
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

    btnRemover.addEventListener("click", () => {
      tarefas = tarefas.filter((item) => item.id !== tarefa.id);
      renderizarTarefas();
    });

    feito.checked = tarefa.concluida;

    feito.addEventListener("change", () => {
      tarefa.concluida = feito.checked;
      renderizarTarefas();
    });

    li.prepend(feito);
    listaTarefas.appendChild(li);
    li.appendChild(btnRemover);
  });
  contadorTarefas.textContent = `Tarefas: ${tarefas.length}`;
};

const filtrarTarefas = (tipo) => {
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
//FUNÇÕES//
