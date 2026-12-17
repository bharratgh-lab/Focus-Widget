import { DEFAULT_WIDGET_WIDTH, type WidgetPosition } from './widgetGeometry';

export type WidgetTheme = 'light' | 'dark';

export interface SectionVisibility {
  time: boolean;
  timer: boolean;
  quote: boolean;
}

export interface WidgetPreferences {
  theme: WidgetTheme;
  visible: SectionVisibility;
  width: number;
  position: WidgetPosition | null;
}

export interface PersistedTimerState {
  durationMs: number;
  remainingMs: number;
  targetEpochMs: number | null;
  isRunning: boolean;
}

const PREFS_STORAGE_KEY = 'win11_fluent_widget_prefs_v2';
const TIMER_STORAGE_KEY = 'win11_fluent_widget_timer_v1';

export const DEFAULT_DURATION_MS = 10 * 60 * 1000;

export const DEFAULT_PREFERENCES: WidgetPreferences = {
  theme: 'light',
  visible: {
    time: true,
    timer: true,
    quote: true,
  },
  width: DEFAULT_WIDGET_WIDTH,
  position: null,
};

export const DEFAULT_TIMER_STATE: PersistedTimerState = {
  durationMs: DEFAULT_DURATION_MS,
  remainingMs: DEFAULT_DURATION_MS,
  targetEpochMs: null,
  isRunning: false,
};

export function loadPreferences(): WidgetPreferences {
  if (typeof window === 'undefined') return DEFAULT_PREFERENCES;
  try {
    const raw = window.localStorage.getItem(PREFS_STORAGE_KEY);
    if (!raw) return DEFAULT_PREFERENCES;
    const parsed = JSON.parse(raw) as Partial<WidgetPreferences>;
    const position =
      parsed.position &&
      typeof parsed.position.x === 'number' &&
      typeof parsed.position.y === 'number' &&
      Number.isFinite(parsed.position.x) &&
      Number.isFinite(parsed.position.y)
        ? { x: parsed.position.x, y: parsed.position.y }
        : null;

    return {
      theme: parsed.theme === 'dark' ? 'dark' : 'light',
      visible: {
        time: typeof parsed.visible?.time === 'boolean' ? parsed.visible.time : true,
        timer: typeof parsed.visible?.timer === 'boolean' ? parsed.visible.timer : true,
        quote: typeof parsed.visible?.quote === 'boolean' ? parsed.visible.quote : true,
      },
      width:
        typeof parsed.width === 'number' && Number.isFinite(parsed.width)
          ? parsed.width
          : DEFAULT_WIDGET_WIDTH,
      position,
    };
  } catch {
    return DEFAULT_PREFERENCES;
  }
}

export function savePreferences(prefs: WidgetPreferences): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PREFS_STORAGE_KEY, JSON.stringify(prefs));
  } catch {
    // Ignore storage errors
  }
}

export function loadTimerState(): PersistedTimerState {
  if (typeof window === 'undefined') return DEFAULT_TIMER_STATE;
  try {
    const raw = window.localStorage.getItem(TIMER_STORAGE_KEY);
    if (!raw) return DEFAULT_TIMER_STATE;
    const parsed = JSON.parse(raw) as Partial<PersistedTimerState>;
    const durationMs =
      typeof parsed.durationMs === 'number' && parsed.durationMs >= 60000
        ? parsed.durationMs
        : DEFAULT_DURATION_MS;
    const remainingMs =
      typeof parsed.remainingMs === 'number' && parsed.remainingMs >= 0
        ? parsed.remainingMs
        : durationMs;
    const isRunning = Boolean(parsed.isRunning && typeof parsed.targetEpochMs === 'number');
    const targetEpochMs = isRunning && typeof parsed.targetEpochMs === 'number' ? parsed.targetEpochMs : null;

    if (isRunning && targetEpochMs !== null) {
      const liveRemaining = Math.max(0, targetEpochMs - Date.now());
      if (liveRemaining === 0) {
        return {
          durationMs,
          remainingMs: 0,
          targetEpochMs: null,
          isRunning: false,
        };
      }
      return {
        durationMs,
        remainingMs: liveRemaining,
        targetEpochMs,
        isRunning: true,
      };
    }

    return {
      durationMs,
      remainingMs,
      targetEpochMs: null,
      isRunning: false,
    };
  } catch {
    return DEFAULT_TIMER_STATE;
  }
}

export function saveTimerState(state: PersistedTimerState): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(TIMER_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage errors
  }
}
