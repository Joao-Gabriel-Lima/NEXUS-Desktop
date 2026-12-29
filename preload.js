const { contextBridge, ipcRenderer } = require("electron");
contextBridge.exposeInMainWorld("nexus", {
    cadastrarTarefa: (tarefa) => ipcRenderer.invoke("cadastrar-tarefa", tarefa),
    listarTarefas: () => ipcRenderer.invoke("listar-tarefas")
});