const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("node:path");
const db = require("./database/database");

ipcMain.handle("cadastrar-tarefa", (event, tarefa) => {
  if (typeof tarefa !== "string" || tarefa.trim() === "") {
    throw new Error("Título da tarefa inválido.");
  }
  tarefa = tarefa.trim();
  const inserirTarefa = db.prepare(
    "INSERT INTO tarefas (texto) VALUES (?)");

  const resultado = inserirTarefa.run(tarefa);

  return {
    id: resultado.lastInsertRowid,
    texto: tarefa,
  };
});

ipcMain.handle("listar-tarefas", () => {
  const tarefas = db.prepare("SELECT * FROM tarefas").all();
  return tarefas;
});

ipcMain.handle("atualizar-status-tarefa", (event, id, concluida) => {
  const atualizar = db.prepare("UPDATE tarefas SET concluida = ? WHERE id = ?;").run(concluida, id);
  return atualizar;
});

ipcMain.handle("editar-tarefa", (event, id, novoTexto) => {
  if (typeof novoTexto !== "string" || novoTexto.trim() === "") {
    throw new Error("Título da tarefa inválido.");
  }
  const atualizar = db.prepare(
    "UPDATE tarefas SET texto = ? WHERE id = ?"
  );

  return atualizar.run(novoTexto.trim(), id);
});

ipcMain.handle("remover-tarefa", (event, id) => {
  const remover = db.prepare(
    "DELETE FROM tarefas WHERE id = ?"
  );
  return remover.run(id);
});

app.whenReady().then(() => {
  const janela = new BrowserWindow({
    width: 1000,
    height: 700,
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false,
      preload: path.join(__dirname, "preload.js"),
    },
  });

  janela.loadFile(path.join(__dirname, "index.html"));
});
