const { app, BrowserWindow, ipcMain } = require('electron');
const path = require('path');
const { HybridGameLoop } = require('./hybrid-gameLoop');

// Keep a global reference of the window object
let mainWindow;
let gameLoop;

function createWindow() {
  // Create the browser window
  mainWindow = new BrowserWindow({
    width: 1400,
    height: 1000,
    webPreferences: {
      nodeIntegration: true,
      contextIsolation: false
    },
    icon: path.join(__dirname, '../assets/icon.png'), // Optional
    title: 'AI Pet',
    resizable: false
  });

  // Load the app
  mainWindow.loadFile('src/index.html');

  // Open DevTools in development
  if (process.argv.includes('--dev')) {
    mainWindow.webContents.openDevTools();
  }

  // Initialize game components (Python backend)
  gameLoop = new HybridGameLoop((data) => {
    // Send updates to renderer process
    if (mainWindow && !mainWindow.isDestroyed()) {
      mainWindow.webContents.send('game-update', data);
    }
  });

  gameLoop.start();
  console.log('🎮 AI Pet Electron app started!');

  // Handle window closed
  mainWindow.on('closed', () => {
    mainWindow = null;
    if (gameLoop) {
      gameLoop.stop();
    }
  });
}

// IPC handlers
ipcMain.handle('send-message', async (event, message) => {
  console.log('💬 User message:', message);
  if (gameLoop) {
    gameLoop.sendMessage(message);
  }
});

ipcMain.handle('force-think', async (event) => {
  console.log('🧠 Forcing AI to think...');
  if (gameLoop) {
    gameLoop.forceThink();
  }
});

ipcMain.handle('toggle-lounge', async (event) => {
  console.log('😌 Toggling lounge mode...');
  if (gameLoop) {
    gameLoop.toggleLounge();
  }
});

ipcMain.handle('set-ai-frequency', async (event, frequency) => {
  console.log(`⏱️ Setting AI frequency to ${frequency} seconds`);
  if (gameLoop) {
    gameLoop.setAiFrequency(frequency);
  }
});

// App event handlers
app.whenReady().then(createWindow);

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('activate', () => {
  if (BrowserWindow.getAllWindows().length === 0) {
    createWindow();
  }
});

// Handle app quit
app.on('before-quit', () => {
  if (gameLoop) {
    gameLoop.stop();
  }
});