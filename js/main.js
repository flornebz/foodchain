// Foodchain - jendela aplikasi desktop (Electron)
const { app, BrowserWindow, Menu } = require('electron');
const path = require('path');

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

function bukaJendela() {
  const jendela = new BrowserWindow({
    width: 1366,
    height: 800,
    minWidth: 960,
    minHeight: 640,
    title: 'Foodchain',
    backgroundColor: '#16271f',
    show: false,
    webPreferences: { contextIsolation: true, nodeIntegration: false, sandbox: true }
  });
  Menu.setApplicationMenu(null);
  jendela.loadFile(path.join(__dirname, '..', 'html', 'index.html'));
  jendela.once('ready-to-show', () => { jendela.maximize(); jendela.show(); });
  // F11 untuk layar penuh
  jendela.webContents.on('before-input-event', (e, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') jendela.setFullScreen(!jendela.isFullScreen());
  });
}

app.whenReady().then(bukaJendela);
app.on('window-all-closed', () => app.quit());
