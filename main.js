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

ipcMain.handle("cadastrar-anotacao", (event, titulo, texto) => {
  if (
    typeof titulo !== "string" || titulo.trim() === "" ||
    typeof texto !== "string" || texto.trim() === ""
  ) {
    throw new Error("Título ou texto da anotação inválido.");
  }

  titulo = titulo.trim();
  texto = texto.trim();

  const inserirAnotacao = db.prepare(
    "INSERT INTO anotacoes (titulo, texto) VALUES (?, ?)"
  );

  const resultado = inserirAnotacao.run(titulo, texto);

  return {
    id: resultado.lastInsertRowid,
    titulo: titulo,
    texto: texto,
  };
});

ipcMain.handle("listar-anotacoes", () => {
  const anotacoes = db.prepare(
    "SELECT * FROM anotacoes"
  ).all();

  return anotacoes;
});

ipcMain.handle("editar-anotacao", (event, id, titulo, texto) => {
  if (
    typeof titulo !== "string" || titulo.trim() === "" ||
    typeof texto !== "string" || texto.trim() === ""
  ) {
    throw new Error("Título ou texto da anotação inválido.");
  }

  const atualizar = db.prepare(
    "UPDATE anotacoes SET titulo = ?, texto = ? WHERE id = ?"
  );

  return atualizar.run(titulo.trim(), texto.trim(), id);
});

ipcMain.handle("remover-anotacao", (event, id) => {
  const remover = db.prepare(
    "DELETE FROM anotacoes WHERE id = ?"
  );

  return remover.run(id);
});

ipcMain.handle("cadastrar-compromisso", (event, titulo, horario, data) => {
  if (
    typeof titulo !== "string" || titulo.trim() === "" ||
    typeof horario !== "string" || horario.trim() === "" ||
    typeof data !== "string" || data.trim() === ""
  ) {
    throw new Error("Dados do compromisso inválidos.");
  }

  titulo = titulo.trim();

  const inserirCompromisso = db.prepare(
    "INSERT INTO compromissos (titulo, horario, data) VALUES (?, ?, ?)"
  );

  const resultado = inserirCompromisso.run(titulo, horario, data);

  return {
    id: resultado.lastInsertRowid,
    titulo,
    horario,
    data
  };
});

ipcMain.handle("listar-compromissos", () => {
  const compromissos = db.prepare(
    "SELECT * FROM compromissos"
  ).all();

  return compromissos;
});

ipcMain.handle("editar-compromisso", (event, id, titulo, horario, data) => {
  if (
    typeof titulo !== "string" || titulo.trim() === "" ||
    typeof horario !== "string" || horario.trim() === "" ||
    typeof data !== "string" || data.trim() === ""
  ) {
    throw new Error("Dados do compromisso inválidos.");
  }

  const atualizar = db.prepare(
    "UPDATE compromissos SET titulo = ?, horario = ?, data = ? WHERE id = ?"
  );

  return atualizar.run(titulo.trim(), horario.trim(), data, id);
});

ipcMain.handle("remover-compromisso", (event, id) => {
  const remover = db.prepare(
    "DELETE FROM compromissos WHERE id = ?"
  );

  return remover.run(id);
});

ipcMain.handle("obter-estatisticas-tarefas", () => {
  const estatisticas = db.prepare(`
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN concluida = 0 THEN 1 ELSE 0 END) AS pendentes,
      SUM(CASE WHEN concluida = 1 THEN 1 ELSE 0 END) AS concluidas
    FROM tarefas
  `).get();

  return estatisticas;
});

ipcMain.handle("obter-total-anotacoes", () => {
  const resultado = db.prepare(
    "SELECT COUNT(*) AS total FROM anotacoes"
  ).get();

  return resultado;
});

ipcMain.handle("listar-proximos-compromissos", () => {
  const compromissos = db.prepare(`
    SELECT * FROM compromissos
    WHERE data >= date('now', 'localtime')
    ORDER BY data ASC, horario ASC
    LIMIT 5
  `).all();

  return compromissos;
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
