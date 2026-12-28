const { app, BrowserWindow, ipcMain } = require("electron");
const path = require("node:path");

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

