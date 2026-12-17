import { useCallback, useEffect, useRef, useState } from 'react';
import { ClockPanel } from './components/ClockPanel';
import { DailyQuotePanel } from './components/DailyQuotePanel';
import { TimerPanel } from './components/TimerPanel';
import { WidgetHeader } from './components/WidgetHeader';
import {
  loadPreferences,
  loadTimerState,
  savePreferences,
  saveTimerState,
  type PersistedTimerState,
  type SectionVisibility,
  type WidgetPreferences,
} from './utils/storage';
import { adjustDurationMs } from './utils/time';
import { usePWAInstall } from './utils/usePWAInstall';
import {
  clampWidgetPosition,
  clampWidgetWidth,
  getDefaultTopRightPosition,
  type WidgetPosition,
} from './utils/widgetGeometry';

const LIGHT_WALLPAPER_SRC = '/src/assets/images/win11_bloom_light_1797510825081.jpg';
const DARK_WALLPAPER_SRC = '/src/assets/images/win11_bloom_dark_1797510825336.jpg';

export default function App() {
  const [preferences, setPreferences] = useState<WidgetPreferences>(() => loadPreferences());
  const [timer, setTimer] = useState<PersistedTimerState>(() => loadTimerState());
  const [now, setNow] = useState<Date>(() => new Date());
  const [displayRemainingMs, setDisplayRemainingMs] = useState<number>(() => loadTimerState().remainingMs);
  const { isInstallable, isInstalled, install } = usePWAInstall();
  const isDesktopApp = typeof window !== 'undefined' && Boolean(window.desktopWidget?.isDesktopApp);

  const widgetRef = useRef<HTMLElement | null>(null);

  const [viewport, setViewport] = useState(() => ({
    width: typeof window !== 'undefined' ? window.innerWidth : 1440,
    height: typeof window !== 'undefined' ? window.innerHeight : 900,
  }));

  const currentWidth = isDesktopApp
    ? Math.max(264, Math.min(460, preferences.width))
    : clampWidgetWidth(preferences.width, viewport.width);
  const activePosition: WidgetPosition = preferences.position
    ? clampWidgetPosition(
        preferences.position,
        viewport.width,
        viewport.height,
        currentWidth,
        widgetRef.current?.offsetHeight ?? 270,
      )
    : getDefaultTopRightPosition(viewport.width, currentWidth);

  // Track viewport resize so floating widget always remains inside bounds
  useEffect(() => {
    const handleWindowResize = () => {
      setViewport({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    };
    window.addEventListener('resize', handleWindowResize);
    return () => window.removeEventListener('resize', handleWindowResize);
  }, []);

  // Sync Tailwind dark mode and desktop-app class on <html>
  useEffect(() => {
    const root = document.documentElement;
    if (preferences.theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
    if (isDesktopApp) {
      root.classList.add('desktop-app');
    } else {
      root.classList.remove('desktop-app');
    }
    savePreferences(preferences);
  }, [preferences, isDesktopApp]);

  // Keep native Electron window tightly sized to the widget content
  useEffect(() => {
    if (!isDesktopApp || !widgetRef.current) return;
    const element = widgetRef.current;

    const syncDesktopSize = () => {
      window.desktopWidget?.setSize(currentWidth, element.offsetHeight);
    };

    syncDesktopSize();
    const observer = new ResizeObserver(syncDesktopSize);
    observer.observe(element);
    return () => observer.disconnect();
  }, [isDesktopApp, currentWidth, preferences.visible]);

  // Persist countdown timer state
  useEffect(() => {
    saveTimerState(timer);
  }, [timer]);

  // Live system clock tick (every 1000ms)
  useEffect(() => {
    const clockInterval = window.setInterval(() => {
      setNow(new Date());
    }, 1000);
    return () => window.clearInterval(clockInterval);
  }, []);

  // Countdown timer loop
  useEffect(() => {
    if (!timer.isRunning || timer.targetEpochMs === null) {
      setDisplayRemainingMs(timer.remainingMs);
      return;
    }

    const target = timer.targetEpochMs;

    const updateRemaining = () => {
      const left = Math.max(0, target - Date.now());
      setDisplayRemainingMs(left);
      if (left === 0) {
        setTimer((prev) => ({
          ...prev,
          remainingMs: 0,
          targetEpochMs: null,
          isRunning: false,
        }));
      }
    };

    updateRemaining();
    const interval = window.setInterval(updateRemaining, 200);
    return () => window.clearInterval(interval);
  }, [timer.isRunning, timer.targetEpochMs, timer.remainingMs]);

  const handleDragPointerDown = useCallback(
    (event: React.PointerEvent<HTMLElement>) => {
      event.preventDefault();
      const startX = event.clientX;
      const startY = event.clientY;
      const originPos = activePosition;
      const widgetHeight = widgetRef.current?.offsetHeight ?? 270;

      const handlePointerMove = (moveEvent: PointerEvent) => {
        const nextPos = clampWidgetPosition(
          {
            x: originPos.x + (moveEvent.clientX - startX),
            y: originPos.y + (moveEvent.clientY - startY),
          },
          window.innerWidth,
          window.innerHeight,
          currentWidth,
          widgetHeight,
        );
        setPreferences((prev) => ({ ...prev, position: nextPos }));
      };

      const handlePointerUp = () => {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerup', handlePointerUp);
      };

      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
    },
    [activePosition, currentWidth],
  );

  const handleResizePointerDown = useCallback(
    (event: React.PointerEvent<HTMLButtonElement>) => {
      event.preventDefault();
      event.stopPropagation();
      const startX = event.clientX;
      const originWidth = currentWidth;
      const originRightEdge = activePosition.x + originWidth;
      const originY = activePosition.y;
      const widgetHeight = widgetRef.current?.offsetHeight ?? 270;

      const handlePointerMove = (moveEvent: PointerEvent) => {
        const deltaX = startX - moveEvent.clientX;
        if (isDesktopApp) {
          const nextWidth = Math.round(Math.min(460, Math.max(264, originWidth + deltaX)));
          setPreferences((prev) => ({
            ...prev,
            width: nextWidth,
          }));
          return;
        }
        const clampedWidth = clampWidgetWidth(originWidth + deltaX, window.innerWidth);
        const clampedPos = clampWidgetPosition(
          { x: originRightEdge - clampedWidth, y: originY },
          window.innerWidth,
          window.innerHeight,
          clampedWidth,
          widgetHeight,
        );
        setPreferences((prev) => ({
          ...prev,
          width: clampedWidth,
          position: clampedPos,
        }));
      };

      const handlePointerUp = () => {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('pointerup', handlePointerUp);
      };

      window.addEventListener('pointermove', handlePointerMove);
      window.addEventListener('pointerup', handlePointerUp);
    },
    [activePosition.x, activePosition.y, currentWidth, isDesktopApp],
  );

  const handleResetPosition = useCallback(() => {
    if (isDesktopApp) {
      window.desktopWidget?.resetPosition();
      return;
    }
    setPreferences((prev) => ({
      ...prev,
      position: null,
    }));
  }, [isDesktopApp]);

  const handleStartPause = useCallback(() => {
    const epochNow = Date.now();
    setTimer((prev) => {
      if (prev.isRunning && prev.targetEpochMs !== null) {
        const left = Math.max(0, prev.targetEpochMs - epochNow);
        return {
          ...prev,
          remainingMs: left,
          targetEpochMs: null,
          isRunning: false,
        };
      }

      const startFromMs = prev.remainingMs === 0 ? prev.durationMs : prev.remainingMs;
      return {
        ...prev,
        remainingMs: startFromMs,
        targetEpochMs: epochNow + startFromMs,
        isRunning: true,
      };
    });
  }, []);

  const handleReset = useCallback(() => {
    setTimer((prev) => ({
      ...prev,
      remainingMs: prev.durationMs,
      targetEpochMs: null,
      isRunning: false,
    }));
    setDisplayRemainingMs(timer.durationMs);
  }, [timer.durationMs]);

  const handleSelectPresetMinutes = useCallback((minutes: number) => {
    const nextDuration = minutes * 60000;
    setTimer({
      durationMs: nextDuration,
      remainingMs: nextDuration,
      targetEpochMs: null,
      isRunning: false,
    });
    setDisplayRemainingMs(nextDuration);
  }, []);

  const handleAdjustMinutes = useCallback((deltaMinutes: number) => {
    setTimer((prev) => {
      if (prev.isRunning) return prev;
      const nextDuration = adjustDurationMs(prev.durationMs, deltaMinutes);
      setDisplayRemainingMs(nextDuration);
      return {
        durationMs: nextDuration,
        remainingMs: nextDuration,
        targetEpochMs: null,
        isRunning: false,
      };
    });
  }, []);

  const handleToggleSection = (section: keyof SectionVisibility) => {
    setPreferences((prev) => ({
      ...prev,
      visible: {
        ...prev.visible,
        [section]: !prev.visible[section],
      },
    }));
  };

  const handleToggleTheme = () => {
    setPreferences((prev) => ({
      ...prev,
      theme: prev.theme === 'dark' ? 'light' : 'dark',
    }));
  };

  return (
    <div
      className={
        isDesktopApp
          ? 'relative w-full bg-transparent'
          : 'relative min-h-screen w-full overflow-x-hidden bg-gradient-to-br from-[#dce9f5] via-[#eaf2f8] to-[#cfddec] dark:from-[#0b1322] dark:via-[#101c30] dark:to-[#090e18] transition-colors duration-300'
      }
    >
      {/* Windows 11 Bloom Wallpaper Layer in browser mode */}
      {!isDesktopApp && (
        <div aria-hidden="true" className="fixed inset-0 z-0 pointer-events-none">
          <img
            src={preferences.theme === 'dark' ? DARK_WALLPAPER_SRC : LIGHT_WALLPAPER_SRC}
            alt=""
            referrerPolicy="no-referrer"
            className="w-full h-full object-cover"
          />
        </div>
      )}

      {/* Movable & Resizable Floating Windows 11 Widget */}
      <main className={isDesktopApp ? 'relative z-10 w-full' : 'relative z-10 min-h-screen w-full'}>
        <aside
          ref={widgetRef}
          aria-label="Floating Windows 11 Time, Countdown Timer, and Daily Quote Widget"
          data-testid="floating-widget"
          style={
            isDesktopApp
              ? { width: '100%' }
              : {
                  left: `${activePosition.x}px`,
                  top: `${activePosition.y}px`,
                  width: `${currentWidth}px`,
                }
          }
          className={`win11-mica-widget rounded-xl border divide-y divide-slate-900/10 dark:divide-white/10 ${
            isDesktopApp
              ? 'relative w-full border-slate-900/15 bg-white/94 dark:border-white/16 dark:bg-[#19202b]/95'
              : 'fixed z-20 max-h-[calc(100vh-1.5rem)] overflow-y-auto win11-scroll border-white/65 bg-white/82 shadow-[0_14px_38px_-10px_rgba(15,23,42,0.22)] dark:border-white/14 dark:bg-[#19202b]/86 dark:shadow-[0_18px_42px_-10px_rgba(0,0,0,0.7)]'
          }`}
        >
          <WidgetHeader
            now={now}
            theme={preferences.theme}
            visible={preferences.visible}
            isInstallable={isInstallable}
            isInstalled={isInstalled}
            isDesktopApp={isDesktopApp}
            onToggleSection={handleToggleSection}
            onToggleTheme={handleToggleTheme}
            onInstall={install}
            onDragPointerDown={handleDragPointerDown}
            onResetPosition={handleResetPosition}
          />

          {preferences.visible.time && <ClockPanel now={now} />}

          {preferences.visible.timer && (
            <TimerPanel
              durationMs={timer.durationMs}
              remainingMs={displayRemainingMs}
              isRunning={timer.isRunning}
              onStartPause={handleStartPause}
              onReset={handleReset}
              onSelectPresetMinutes={handleSelectPresetMinutes}
              onAdjustMinutes={handleAdjustMinutes}
            />
          )}

          {preferences.visible.quote && <DailyQuotePanel now={now} />}

          {/* Bottom-left resize grip */}
          <button
            type="button"
            data-testid="resize-handle"
            aria-label="Drag to resize widget width"
            onPointerDown={handleResizePointerDown}
            className={`absolute bottom-0.5 left-0.5 w-4 h-4 flex items-end justify-start p-0.5 cursor-ew-resize touch-none text-slate-400 hover:text-slate-700 dark:text-slate-500 dark:hover:text-slate-200 focus-visible:outline-2 focus-visible:outline-[#0067C0] dark:focus-visible:outline-[#4CC2FF] rounded ${
              isDesktopApp ? 'electron-no-drag' : ''
            }`}
          >
            <svg width="8" height="8" viewBox="0 0 8 8" fill="none" aria-hidden="true">
              <path d="M1 3V7H5" stroke="currentColor" strokeWidth="1.25" strokeLinecap="round" />
            </svg>
          </button>
        </aside>
      </main>
    </div>
  );
}
