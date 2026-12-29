const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("nexus", {
    cadastrarTarefa: (tarefa) => ipcRenderer.invoke("cadastrar-tarefa", tarefa),
    listarTarefas: () => ipcRenderer.invoke("listar-tarefas"),
    atualizarStatusTarefa: (id, concluida) => ipcRenderer.invoke("atualizar-status-tarefa", id, concluida),
    editarTarefa: (id, novoTexto) => ipcRenderer.invoke("editar-tarefa", id, novoTexto),
    removerTarefa: (id) => ipcRenderer.invoke("remover-tarefa", id),
    cadastrarAnotacao: (titulo, texto) =>ipcRenderer.invoke("cadastrar-anotacao", titulo, texto),
    listarAnotacoes: () =>ipcRenderer.invoke("listar-anotacoes"),
    editarAnotacao: (id, titulo, texto) =>ipcRenderer.invoke("editar-anotacao", id, titulo, texto),
    removerAnotacao: (id) =>ipcRenderer.invoke("remover-anotacao", id)
});