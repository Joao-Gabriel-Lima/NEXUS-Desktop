//CONSTANTES//
//ESTADOS
let anotacoes = [];
let anotacaoEditando = null;
//ESTADOS
window.inicializarAnotacoes = () => {
const formAnotacao = document.getElementById("formAnotacao");
const tituloAnotacao = document.getElementById("tituloAnotacao");
const textoAnotacao = document.getElementById("textoAnotacao");
const listaAnotacoes = document.getElementById("anotacoes");
//CONSTANTES//
//AÇÕES//
formAnotacao.addEventListener("submit", (event) => {
    event.preventDefault();

    const titulo = tituloAnotacao.value.trim();
    const texto = textoAnotacao.value.trim();

    if (titulo === "" || texto === "") {
        alert("Preencha todos os campos!");
        return;
    }

    const anotacao = {
        id: Date.now(),
        titulo: titulo,
        texto: texto
    };

    anotacoes.push(anotacao);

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

        li.appendChild(titulo);
        li.appendChild(texto);

        listaAnotacoes.appendChild(li);
    });
};
renderizarAnotacoes();
//FUNÇÕES//
};