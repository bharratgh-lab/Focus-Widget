export interface DesktopWidgetBridge {
  isDesktopApp: boolean;
  setSize: (width: number, height: number) => void;
  resetPosition: () => void;
}

declare global {
  interface Window {
    desktopWidget?: DesktopWidgetBridge;
  }
}

export {};
