const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("node:path");
const db = require("./database/database");

//FUNÇÃO GRANDONA QUE O CHAT GEROU PARA FREQUENCIA DOS HABITOS
function calcularSequenciaHabito(habito, historico) {
  const diasSemana =
    habito.frequencia === "diaria"
      ? [0, 1, 2, 3, 4, 5, 6]
      : JSON.parse(habito.dias_semana || "[]");

  const diasConcluidos = new Set(
    historico.map((registro) => registro.data)
  );

  const hoje = new Date();
  hoje.setHours(0, 0, 0, 0);

  // Se hoje ainda não foi concluído, começamos a verificar ontem.
  if (
    diasSemana.includes(hoje.getDay()) &&
    !diasConcluidos.has(
      `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`
    )
  ) {
    hoje.setDate(hoje.getDate() - 1);
  }

  let sequencia = 0;

  while (true) {
    const diaSemana = hoje.getDay();

    const data = [
      hoje.getFullYear(),
      String(hoje.getMonth() + 1).padStart(2, "0"),
      String(hoje.getDate()).padStart(2, "0")
    ].join("-");

    if (diasSemana.includes(diaSemana)) {
      if (!diasConcluidos.has(data)) {
        break;
      }

      sequencia++;
    }

    hoje.setDate(hoje.getDate() - 1);
  }

  return sequencia;
}
//FUNÇÃO GRANDONA QUE O CHAT GEROU PARA FREQUENCIA DOS HABITOS

ipcMain.handle("cadastrar-tarefa", (event, tarefa) => {
  if (typeof tarefa !== "string" || tarefa.trim() === "") {
    throw new Error("Título da tarefa inválido.");
  }
  tarefa = tarefa.trim();
  const inserirTarefa = db.prepare("INSERT INTO tarefas (texto) VALUES (?)");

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
  const atualizar = db
    .prepare("UPDATE tarefas SET concluida = ? WHERE id = ?;")
    .run(concluida, id);
  return atualizar;
});

ipcMain.handle("editar-tarefa", (event, id, novoTexto) => {
  if (typeof novoTexto !== "string" || novoTexto.trim() === "") {
    throw new Error("Título da tarefa inválido.");
  }
  const atualizar = db.prepare("UPDATE tarefas SET texto = ? WHERE id = ?");

  return atualizar.run(novoTexto.trim(), id);
});

ipcMain.handle("remover-tarefa", (event, id) => {
  const remover = db.prepare("DELETE FROM tarefas WHERE id = ?");
  return remover.run(id);
});

ipcMain.handle("cadastrar-anotacao", (event, titulo, texto) => {
  if (
    typeof titulo !== "string" ||
    titulo.trim() === "" ||
    typeof texto !== "string" ||
    texto.trim() === ""
  ) {
    throw new Error("Título ou texto da anotação inválido.");
  }

  titulo = titulo.trim();
  texto = texto.trim();

  const inserirAnotacao = db.prepare(
    "INSERT INTO anotacoes (titulo, texto) VALUES (?, ?)",
  );

  const resultado = inserirAnotacao.run(titulo, texto);

  return {
    id: resultado.lastInsertRowid,
    titulo: titulo,
    texto: texto,
  };
});

ipcMain.handle("listar-anotacoes", () => {
  const anotacoes = db.prepare("SELECT * FROM anotacoes").all();

  return anotacoes;
});

ipcMain.handle("editar-anotacao", (event, id, titulo, texto) => {
  if (
    typeof titulo !== "string" ||
    titulo.trim() === "" ||
    typeof texto !== "string" ||
    texto.trim() === ""
  ) {
    throw new Error("Título ou texto da anotação inválido.");
  }

  const atualizar = db.prepare(
    "UPDATE anotacoes SET titulo = ?, texto = ? WHERE id = ?",
  );

  return atualizar.run(titulo.trim(), texto.trim(), id);
});

ipcMain.handle("remover-anotacao", (event, id) => {
  const remover = db.prepare("DELETE FROM anotacoes WHERE id = ?");

  return remover.run(id);
});

ipcMain.handle("cadastrar-compromisso", (event, titulo, horario, data) => {
  if (
    typeof titulo !== "string" ||
    titulo.trim() === "" ||
    typeof horario !== "string" ||
    horario.trim() === "" ||
    typeof data !== "string" ||
    data.trim() === ""
  ) {
    throw new Error("Dados do compromisso inválidos.");
  }

  titulo = titulo.trim();

  const inserirCompromisso = db.prepare(
    "INSERT INTO compromissos (titulo, horario, data) VALUES (?, ?, ?)",
  );

  const resultado = inserirCompromisso.run(titulo, horario, data);

  return {
    id: resultado.lastInsertRowid,
    titulo,
    horario,
    data,
  };
});

ipcMain.handle("listar-compromissos", () => {
  const compromissos = db.prepare("SELECT * FROM compromissos").all();

  return compromissos;
});

ipcMain.handle("editar-compromisso", (event, id, titulo, horario, data) => {
  if (
    typeof titulo !== "string" ||
    titulo.trim() === "" ||
    typeof horario !== "string" ||
    horario.trim() === "" ||
    typeof data !== "string" ||
    data.trim() === ""
  ) {
    throw new Error("Dados do compromisso inválidos.");
  }

  const atualizar = db.prepare(
    "UPDATE compromissos SET titulo = ?, horario = ?, data = ? WHERE id = ?",
  );

  return atualizar.run(titulo.trim(), horario.trim(), data, id);
});

ipcMain.handle("remover-compromisso", (event, id) => {
  const remover = db.prepare("DELETE FROM compromissos WHERE id = ?");

  return remover.run(id);
});

ipcMain.handle("obter-estatisticas-tarefas", () => {
  const estatisticas = db
    .prepare(
      `
    SELECT
      COUNT(*) AS total,
      SUM(CASE WHEN concluida = 0 THEN 1 ELSE 0 END) AS pendentes,
      SUM(CASE WHEN concluida = 1 THEN 1 ELSE 0 END) AS concluidas
    FROM tarefas
  `,
    )
    .get();

  return estatisticas;
});

ipcMain.handle("obter-total-anotacoes", () => {
  const resultado = db.prepare("SELECT COUNT(*) AS total FROM anotacoes").get();

  return resultado;
});

ipcMain.handle("listar-proximos-compromissos", () => {
  const compromissos = db
    .prepare(
      `
    SELECT * FROM compromissos
    WHERE data >= date('now', 'localtime')
    ORDER BY data ASC, horario ASC
    LIMIT 5
  `,
    )
    .all();

  return compromissos;
});

ipcMain.handle(
  "cadastrar-habito",
  (event, titulo, descricao, frequencia, diasSemana) => {
    if (
      typeof titulo !== "string" ||
      titulo.trim() === "" ||
      typeof descricao !== "string" ||
      !["diaria", "personalizada"].includes(frequencia) ||
      !Array.isArray(diasSemana)
    ) {
      throw new Error("Dados do hábito inválidos.");
    }
    const diasValidos = [0, 1, 2, 3, 4, 5, 6];

    if (
      diasSemana.some((dia) => !diasValidos.includes(dia)) ||
      new Set(diasSemana).size !== diasSemana.length
    ) {
      throw new Error("Dias da semana inválidos.");
    }

    if (frequencia === "personalizada" && diasSemana.length === 0) {
      throw new Error("Selecione pelo menos um dia da semana.");
    }

    titulo = titulo.trim();
    descricao = descricao.trim();

    const diasSemanaJSON = JSON.stringify(diasSemana);

    const inserirHabito = db.prepare(`
    INSERT INTO habitos (titulo, descricao, frequencia, dias_semana)
    VALUES (?, ?, ?, ?)
  `);

    const resultado = inserirHabito.run(
      titulo,
      descricao,
      frequencia,
      diasSemanaJSON,
    );

    return {
      id: resultado.lastInsertRowid,
      titulo,
      descricao,
      frequencia,
      diasSemana,
    };
  },
);

ipcMain.handle("listar-habitos", () => {
  const habitos = db.prepare(
    "SELECT * FROM habitos ORDER BY id DESC"
  ).all();

  return habitos.map((habito) => {
    const historico = db.prepare(`
      SELECT data FROM registros_habitos
      WHERE habito_id = ?
    `).all(habito.id);

    return {
      ...habito,
      diasSemana: JSON.parse(habito.dias_semana || "[]"),
      sequencia: calcularSequenciaHabito(habito, historico)
    };
  });
});

ipcMain.handle(
  "editar-habito",
  (event, id, titulo, descricao, frequencia, diasSemana) => {
    if (
      !Number.isInteger(id) || id <= 0 ||
      typeof titulo !== "string" || titulo.trim() === "" ||
      typeof descricao !== "string" ||
      !["diaria", "personalizada"].includes(frequencia) ||
      !Array.isArray(diasSemana)
    ) {
      throw new Error("Dados do hábito inválidos.");
    }

    const diasValidos = [0, 1, 2, 3, 4, 5, 6];

    if (
      diasSemana.some((dia) => !diasValidos.includes(dia)) ||
      new Set(diasSemana).size !== diasSemana.length
    ) {
      throw new Error("Dias da semana inválidos.");
    }

    if (frequencia === "personalizada" && diasSemana.length === 0) {
      throw new Error("Selecione pelo menos um dia da semana.");
    }

    const atualizar = db.prepare(`
      UPDATE habitos
      SET titulo = ?, descricao = ?, frequencia = ?, dias_semana = ?
      WHERE id = ?
    `);

    return atualizar.run(
      titulo.trim(),
      descricao.trim(),
      frequencia,
      JSON.stringify(diasSemana),
      id
    );
  }
);

ipcMain.handle("remover-habito", (event, id) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("ID do hábito inválido.");
  }

  const remover = db.transaction(() => {
    db.prepare(
      "DELETE FROM registros_habitos WHERE habito_id = ?"
    ).run(id);

    return db.prepare(
      "DELETE FROM habitos WHERE id = ?"
    ).run(id);
  });

  return remover();
});

ipcMain.handle("marcar-habito-concluido", (event, id, data) => {
  if (
    !Number.isInteger(id) || id <= 0 ||
    typeof data !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(data)
  ) {
    throw new Error("Dados do registro inválidos.");
  }

  const registrar = db.prepare(`
    INSERT OR IGNORE INTO registros_habitos (habito_id, data)
    VALUES (?, ?)
  `);

  const resultado = registrar.run(id, data);

  return {
    registrado: resultado.changes > 0
  };
});

ipcMain.handle("desmarcar-habito", (event, id, data) => {
  if (
    !Number.isInteger(id) || id <= 0 ||
    typeof data !== "string" ||
    !/^\d{4}-\d{2}-\d{2}$/.test(data)
  ) {
    throw new Error("Dados do registro inválidos.");
  }

  const remover = db.prepare(`
    DELETE FROM registros_habitos
    WHERE habito_id = ? AND data = ?
  `);

  return remover.run(id, data);
});

ipcMain.handle("listar-historico-habito", (event, id) => {
  if (!Number.isInteger(id) || id <= 0) {
    throw new Error("ID do hábito inválido.");
  }

  const historico = db.prepare(`
    SELECT * FROM registros_habitos
    WHERE habito_id = ?
    ORDER BY data DESC
  `).all(id);

  return historico;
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
