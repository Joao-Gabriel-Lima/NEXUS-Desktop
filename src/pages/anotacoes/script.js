//CONSTANTES//
//ESTADOS
let anotacoes = [];
let anotacaoEditando = null;
//ESTADOS
window.inicializarAnotacoes = async () => {
  const formAnotacao = document.getElementById("formAnotacao");
  const tituloAnotacao = document.getElementById("tituloAnotacao");
  const textoAnotacao = document.getElementById("textoAnotacao");
  const listaAnotacoes = document.getElementById("anotacoes");
  //CONSTANTES//
  //AÇÕES//
  formAnotacao.addEventListener("submit", async (event) => {
    event.preventDefault();

    const titulo = tituloAnotacao.value.trim();
    const texto = textoAnotacao.value.trim();

    if (titulo === "" || texto === "") {
      alert("Preencha todos os campos!");
      return;
    }

    if (anotacaoEditando !== null) {
      const anotacao = anotacoes.find((item) => item.id === anotacaoEditando);
      if (!anotacao) return;

      await window.nexus.editarAnotacao(anotacao.id, titulo, texto);

      anotacao.titulo = titulo;
      anotacao.texto = texto;

      anotacaoEditando = null;
    } else {
      const anotacao = await window.nexus.cadastrarAnotacao(titulo, texto);
      anotacoes.push(anotacao);
    }

    tituloAnotacao.value = "";
    textoAnotacao.value = "";

    renderizarAnotacoes();
  });
  //AÇÕES//
  //FUNÇÕES//
  const renderizarAnotacoes = () => {
    listaAnotacoes.innerHTML = "";

    anotacoes.forEach((anotacao) => {
      const li = document.createElement("li");

      const titulo = document.createElement("h3");
      titulo.textContent = anotacao.titulo;

      const texto = document.createElement("p");
      texto.textContent = anotacao.texto;

      const btnEditar = document.createElement("button");
      btnEditar.textContent = "✏️";

      const btnRemover = document.createElement("button");
      btnRemover.textContent = "🗑";

      btnEditar.addEventListener("click", () => {
        anotacaoEditando = anotacao.id;

        tituloAnotacao.value = anotacao.titulo;
        textoAnotacao.value = anotacao.texto;

        tituloAnotacao.focus();
      });
      btnRemover.addEventListener("click", async () => {
        await window.nexus.removerAnotacao(anotacao.id);

        anotacoes = anotacoes.filter((item) => item.id !== anotacao.id);

        if (anotacaoEditando === anotacao.id) {
          anotacaoEditando = null;
          tituloAnotacao.value = "";
          textoAnotacao.value = "";
        }

        renderizarAnotacoes();
      });

      li.appendChild(btnEditar);
      li.appendChild(btnRemover);
      li.appendChild(titulo);
      li.appendChild(texto);

      listaAnotacoes.appendChild(li);
    });
  };
  anotacoes = await window.nexus.listarAnotacoes();
  renderizarAnotacoes();
  //FUNÇÕES//
};
