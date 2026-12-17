const { app, BrowserWindow, Menu, Tray, ipcMain, nativeImage, protocol, screen } = require('electron');
const fs = require('fs');
const path = require('path');

protocol.registerSchemesAsPrivileged([
  {
    scheme: 'app',
    privileges: {
      standard: true,
      secure: true,
      supportFetchAPI: true,
      corsEnabled: true,
    },
  },
]);

const MIME_TYPES = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.mjs': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.webmanifest': 'application/manifest+json; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.ico': 'image/x-icon',
  '.woff': 'font/woff',
  '.woff2': 'font/woff2',
};

const DIST_DIR = path.resolve(__dirname, '..', 'dist');
const ICON_PATH = path.resolve(__dirname, 'icon.png');
const DEFAULT_WIDTH = 284;
const DEFAULT_HEIGHT = 276;
const EDGE_MARGIN = 12;

let mainWindow = null;
let tray = null;
let alwaysOnTop = true;

function getBoundsPath() {
  return path.join(app.getPath('userData'), 'widget-bounds.json');
}

function loadSavedBounds() {
  try {
    const raw = fs.readFileSync(getBoundsPath(), 'utf8');
    const parsed = JSON.parse(raw);
    if (
      typeof parsed?.x === 'number' &&
      typeof parsed?.y === 'number' &&
      typeof parsed?.width === 'number'
    ) {
      return parsed;
    }
  } catch {
    // Ignore missing or corrupt bounds file
  }
  return null;
}

function saveBounds(bounds) {
  try {
    fs.writeFileSync(getBoundsPath(), JSON.stringify(bounds));
  } catch {
    // Ignore write errors
  }
}

function getTopRightPosition(width) {
  const { workArea } = screen.getPrimaryDisplay();
  return {
    x: Math.round(workArea.x + workArea.width - width - EDGE_MARGIN),
    y: Math.round(workArea.y + EDGE_MARGIN),
  };
}

function clampToScreen(x, y, width, height) {
  const display = screen.getDisplayMatching({ x, y, width, height });
  const { workArea } = display;
  const maxX = Math.max(workArea.x + EDGE_MARGIN, workArea.x + workArea.width - width - EDGE_MARGIN);
  const maxY = Math.max(workArea.y + EDGE_MARGIN, workArea.y + workArea.height - height - EDGE_MARGIN);
  return {
    x: Math.round(Math.min(maxX, Math.max(workArea.x + EDGE_MARGIN, x))),
    y: Math.round(Math.min(maxY, Math.max(workArea.y + EDGE_MARGIN, y))),
  };
}

function registerAppProtocol() {
  protocol.handle('app', (request) => {
    const url = new URL(request.url);
    let relativePath = decodeURIComponent(url.pathname);
    if (relativePath === '/' || relativePath === '') {
      relativePath = '/index.html';
    }

    const candidatePath = path.resolve(DIST_DIR, '.' + relativePath);
    const isInsideDist =
      candidatePath === DIST_DIR || candidatePath.startsWith(DIST_DIR + path.sep);

    const filePath =
      isInsideDist && fs.existsSync(candidatePath) && fs.statSync(candidatePath).isFile()
        ? candidatePath
        : path.join(DIST_DIR, 'index.html');

    const ext = path.extname(filePath).toLowerCase();
    const mimeType = MIME_TYPES[ext] || 'application/octet-stream';
    const data = fs.readFileSync(filePath);

    return new Response(data, {
      headers: {
        'Content-Type': mimeType,
      },
    });
  });
}

function createWindow() {
  const saved = loadSavedBounds();
  const width = saved?.width ? Math.min(460, Math.max(264, Math.round(saved.width))) : DEFAULT_WIDTH;
  const defaultPos = getTopRightPosition(width);
  const initialPos = saved
    ? clampToScreen(saved.x, saved.y, width, DEFAULT_HEIGHT)
    : defaultPos;

  mainWindow = new BrowserWindow({
    x: initialPos.x,
    y: initialPos.y,
    width,
    height: DEFAULT_HEIGHT,
    minWidth: 264,
    maxWidth: 460,
    minHeight: 40,
    frame: false,
    transparent: true,
    backgroundColor: '#00000000',
    alwaysOnTop,
    resizable: true,
    maximizable: false,
    minimizable: false,
    fullscreenable: false,
    hasShadow: false,
    icon: ICON_PATH,
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      contextIsolation: true,
      nodeIntegration: false,
    },
  });

  mainWindow.setAlwaysOnTop(alwaysOnTop, 'floating');
  mainWindow.loadURL('app://widget/');

  mainWindow.on('moved', () => {
    if (!mainWindow || mainWindow.isDestroyed()) return;
    const [x, y] = mainWindow.getPosition();
    const [w] = mainWindow.getSize();
    saveBounds({ x, y, width: w });
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

function updateTrayMenu() {
  if (!tray) return;
  const loginSettings = app.getLoginItemSettings();
  const contextMenu = Menu.buildFromTemplate([
    {
      label: mainWindow && mainWindow.isVisible() ? 'Hide Widget' : 'Show Widget',
      click: () => {
        if (!mainWindow) {
          createWindow();
          return;
        }
        if (mainWindow.isVisible()) {
          mainWindow.hide();
        } else {
          mainWindow.show();
          mainWindow.focus();
        }
        updateTrayMenu();
      },
    },
    {
      label: 'Always on Top',
      type: 'checkbox',
      checked: alwaysOnTop,
      click: (item) => {
        alwaysOnTop = item.checked;
        if (mainWindow && !mainWindow.isDestroyed()) {
          mainWindow.setAlwaysOnTop(alwaysOnTop, 'floating');
        }
      },
    },
    {
      label: 'Reset to Top-Right',
      click: () => {
        if (!mainWindow || mainWindow.isDestroyed()) return;
        const [w] = mainWindow.getSize();
        const topRight = getTopRightPosition(w);
        mainWindow.setPosition(topRight.x, topRight.y);
        saveBounds({ x: topRight.x, y: topRight.y, width: w });
      },
    },
    {
      label: 'Start with Windows',
      type: 'checkbox',
      checked: loginSettings.openAtLogin,
      click: (item) => {
        app.setLoginItemSettings({ openAtLogin: item.checked });
      },
    },
    { type: 'separator' },
    {
      label: 'Quit',
      click: () => {
        app.quit();
      },
    },
  ]);
  tray.setContextMenu(contextMenu);
}

function createTray() {
  const icon = nativeImage.createFromPath(ICON_PATH).resize({ width: 16, height: 16 });
  tray = new Tray(icon);
  tray.setToolTip('Fluent Focus Widget');
  tray.on('click', () => {
    if (!mainWindow) {
      createWindow();
      return;
    }
    if (mainWindow.isVisible()) {
      mainWindow.hide();
    } else {
      mainWindow.show();
      mainWindow.focus();
    }
    updateTrayMenu();
  });
  updateTrayMenu();
}

const gotSingleInstanceLock = app.requestSingleInstanceLock();
if (!gotSingleInstanceLock) {
  app.quit();
} else {
  app.on('second-instance', () => {
    if (mainWindow) {
      if (!mainWindow.isVisible()) mainWindow.show();
      mainWindow.focus();
    }
  });

  app.whenReady().then(() => {
    registerAppProtocol();
    createWindow();
    createTray();

    ipcMain.on('widget-resize', (_event, payload) => {
      if (!mainWindow || mainWindow.isDestroyed()) return;
      const nextWidth = Math.min(460, Math.max(264, Math.round(payload?.width ?? DEFAULT_WIDTH)));
      const nextHeight = Math.min(900, Math.max(40, Math.ceil(payload?.height ?? DEFAULT_HEIGHT)));
      const [curX, curY] = mainWindow.getPosition();
      const [curW] = mainWindow.getSize();
      // Keep right edge anchored when width changes
      const nextX = curW !== nextWidth ? curX + (curW - nextWidth) : curX;
      const clamped = clampToScreen(nextX, curY, nextWidth, nextHeight);
      mainWindow.setBounds({ x: clamped.x, y: clamped.y, width: nextWidth, height: nextHeight });
      saveBounds({ x: clamped.x, y: clamped.y, width: nextWidth });
    });

    ipcMain.on('widget-reset-position', () => {
      if (!mainWindow || mainWindow.isDestroyed()) return;
      const [w] = mainWindow.getSize();
      const topRight = getTopRightPosition(w);
      mainWindow.setPosition(topRight.x, topRight.y);
      saveBounds({ x: topRight.x, y: topRight.y, width: w });
    });
  });

  app.on('window-all-closed', () => {
    if (process.platform !== 'darwin') {
      app.quit();
    }
  });
}
