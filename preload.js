const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("nexus", {
    cadastrarTarefa: (tarefa) => ipcRenderer.invoke("cadastrar-tarefa", tarefa),
    listarTarefas: () => ipcRenderer.invoke("listar-tarefas"),
    atualizarStatusTarefa: (id, concluida) => ipcRenderer.invoke("atualizar-status-tarefa", id, concluida)
});