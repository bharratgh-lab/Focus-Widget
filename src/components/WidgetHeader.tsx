import React, { useState } from 'react';
import { Download, GripVertical, Moon, Sun, X } from 'lucide-react';
import { formatShortHeaderDate } from '../utils/time';
import type { SectionVisibility, WidgetTheme } from '../utils/storage';

interface WidgetHeaderProps {
  now: Date;
  theme: WidgetTheme;
  visible: SectionVisibility;
  isInstallable: boolean;
  isInstalled: boolean;
  isDesktopApp?: boolean;
  onToggleSection: (section: keyof SectionVisibility) => void;
  onToggleTheme: () => void;
  onInstall: () => Promise<boolean>;
  onDragPointerDown: (event: React.PointerEvent<HTMLElement>) => void;
  onResetPosition: () => void;
}

export const WidgetHeader: React.FC<WidgetHeaderProps> = ({
  now,
  theme,
  visible,
  isInstallable,
  isInstalled,
  isDesktopApp = false,
  onToggleSection,
  onToggleTheme,
  onInstall,
  onDragPointerDown,
  onResetPosition,
}) => {
  const headerDate = formatShortHeaderDate(now);
  const [showInstallTip, setShowInstallTip] = useState(false);

  const sections: { key: keyof SectionVisibility; label: string }[] = [
    { key: 'time', label: 'Time' },
    { key: 'timer', label: 'Timer' },
    { key: 'quote', label: 'Quote' },
  ];

  const handleHeaderPointerDown = (event: React.PointerEvent<HTMLElement>) => {
    if (isDesktopApp) return;
    const target = event.target as HTMLElement;
    if (target.closest('button')) return;
    onDragPointerDown(event);
  };

  const handleInstallClick = async () => {
    if (isInstallable) {
      await onInstall();
      return;
    }
    setShowInstallTip((prev) => !prev);
  };

  return (
    <header
      onPointerDown={handleHeaderPointerDown}
      onDoubleClick={(e) => {
        if (!(e.target as HTMLElement).closest('button')) {
          onResetPosition();
        }
      }}
      className={`relative px-2.5 py-2 flex items-center justify-between gap-1.5 cursor-grab active:cursor-grabbing select-none touch-none ${
        isDesktopApp ? 'electron-drag' : ''
      }`}
    >
      <div className="flex items-center gap-1 min-w-0">
        <GripVertical
          className="w-3.5 h-3.5 text-slate-400 dark:text-slate-500 shrink-0"
          aria-hidden="true"
        />
        <span className="text-[11px] font-medium text-slate-600 dark:text-slate-300 whitespace-nowrap truncate">
          {headerDate}
        </span>
      </div>

      <div className={`flex items-center gap-1 shrink-0 ${isDesktopApp ? 'electron-no-drag' : ''}`}>
        <div
          role="group"
          aria-label="Toggle widget sections"
          className="inline-flex items-center p-0.5 rounded-md bg-slate-900/[0.06] dark:bg-white/[0.08]"
        >
          {sections.map(({ key, label }) => {
            const active = visible[key];
            return (
              <button
                key={key}
                type="button"
                onClick={() => onToggleSection(key)}
                aria-pressed={active}
                className={`px-1.5 py-0.5 text-[11px] font-semibold rounded transition-colors whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0067C0] dark:focus-visible:outline-[#4CC2FF] ${
                  active
                    ? 'bg-white text-slate-900 shadow-xs dark:bg-slate-800 dark:text-slate-50'
                    : 'text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white'
                }`}
              >
                {label}
              </button>
            );
          })}
        </div>

        {!isInstalled && !isDesktopApp && (
          <button
            type="button"
            onClick={handleInstallClick}
            aria-label="Install widget on Windows 11"
            aria-expanded={!isInstallable ? showInstallTip : undefined}
            className="inline-flex items-center justify-center w-6 h-6 rounded-md border border-slate-900/10 bg-white/70 text-slate-700 hover:bg-white transition-colors shrink-0 dark:border-white/12 dark:bg-white/[0.08] dark:text-slate-200 dark:hover:bg-white/[0.14] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0067C0] dark:focus-visible:outline-[#4CC2FF]"
          >
            <Download className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        )}

        <button
          type="button"
          onClick={onToggleTheme}
          aria-label={theme === 'dark' ? 'Switch to Light theme' : 'Switch to Dark theme'}
          className="inline-flex items-center justify-center w-6 h-6 rounded-md border border-slate-900/10 bg-white/70 text-slate-700 hover:bg-white transition-colors shrink-0 dark:border-white/12 dark:bg-white/[0.08] dark:text-slate-200 dark:hover:bg-white/[0.14] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0067C0] dark:focus-visible:outline-[#4CC2FF]"
        >
          {theme === 'dark' ? (
            <Sun className="w-3.5 h-3.5 text-amber-400" aria-hidden="true" />
          ) : (
            <Moon className="w-3.5 h-3.5 text-slate-700" aria-hidden="true" />
          )}
        </button>
      </div>

      {showInstallTip && !isInstalled && !isInstallable && (
        <div
          role="dialog"
          aria-label="Install instructions"
          className="mt-1 p-2.5 rounded-lg border border-slate-900/12 bg-white/95 text-slate-800 shadow-lg dark:border-white/14 dark:bg-[#1e2633]/95 dark:text-slate-100 absolute right-2 top-full z-30 w-[248px] text-[11px] leading-relaxed cursor-default"
        >
          <div className="flex items-start justify-between gap-2">
            <span className="font-semibold text-slate-900 dark:text-white">
              Install on Windows 11
            </span>
            <button
              type="button"
              onClick={() => setShowInstallTip(false)}
              aria-label="Close install instructions"
              className="text-slate-500 hover:text-slate-900 dark:text-slate-400 dark:hover:text-white"
            >
              <X className="w-3.5 h-3.5" aria-hidden="true" />
            </button>
          </div>
          <p className="mt-1 text-slate-600 dark:text-slate-300">
            In Edge or Chrome, click the install icon in the address bar, or open the browser menu and select Apps → Install this site as an app.
          </p>
        </div>
      )}
    </header>
  );
};
