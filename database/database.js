const Database = require("better-sqlite3");
const path = require("node:path");
const { app } = require("electron");

const db = new Database(path.join(app.getPath("userData"), "nexus.db"));
db.pragma("foreign_keys = ON");
db.exec(`
    CREATE TABLE IF NOT EXISTS tarefas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    texto TEXT NOT NULL,
    concluida INTEGER NOT NULL DEFAULT 0
);
    CREATE TABLE IF NOT EXISTS anotacoes (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    texto TEXT NOT NULL
);
    CREATE TABLE IF NOT EXISTS compromissos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    horario TEXT NOT NULL,
    data TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS habitos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    titulo TEXT NOT NULL,
    descricao TEXT,
    frequencia TEXT NOT NULL,
    dias_semana TEXT
);
CREATE TABLE IF NOT EXISTS registros_habitos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    habito_id INTEGER NOT NULL,
    data TEXT NOT NULL,
    FOREIGN KEY (habito_id) REFERENCES habitos(id),
    UNIQUE (habito_id, data)
);
`);

module.exports = db;
