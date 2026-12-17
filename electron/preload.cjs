const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('desktopWidget', {
  isDesktopApp: true,
  setSize: (width, height) => {
    ipcRenderer.send('widget-resize', { width, height });
  },
  resetPosition: () => {
    ipcRenderer.send('widget-reset-position');
  },
});
