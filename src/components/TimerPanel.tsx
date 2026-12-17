import React from 'react';
import { Minus, Pause, Play, Plus, RotateCcw } from 'lucide-react';
import { formatCountdownMs } from '../utils/time';

interface TimerPanelProps {
  durationMs: number;
  remainingMs: number;
  isRunning: boolean;
  onStartPause: () => void;
  onReset: () => void;
  onSelectPresetMinutes: (minutes: number) => void;
  onAdjustMinutes: (deltaMinutes: number) => void;
}

const PRESET_MINUTES = [10, 15, 20, 30] as const;

export const TimerPanel: React.FC<TimerPanelProps> = ({
  durationMs,
  remainingMs,
  isRunning,
  onStartPause,
  onReset,
  onSelectPresetMinutes,
  onAdjustMinutes,
}) => {
  const formatted = formatCountdownMs(remainingMs);
  const isModified = remainingMs !== durationMs;
  const progressPercent = durationMs > 0 ? (remainingMs / durationMs) * 100 : 0;

  const primaryLabel = formatted.isFinished
    ? 'Restart'
    : isRunning
      ? 'Pause'
      : isModified
        ? 'Resume'
        : 'Start';

  return (
    <section aria-label="Countdown timer" className="relative px-3.5 py-2.5">
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-baseline gap-2 select-none">
          <span
            data-testid="timer-display"
            className={`font-mono-tabular text-[1.65rem] font-semibold tracking-tight leading-none ${
              formatted.isFinished
                ? 'text-[#0067C0] dark:text-[#4CC2FF]'
                : 'text-slate-900 dark:text-slate-50'
            }`}
          >
            {formatted.text}
          </span>
          {formatted.isFinished && (
            <span className="text-[11px] font-semibold text-[#0067C0] dark:text-[#4CC2FF]">
              Done
            </span>
          )}
        </div>

        <div className="flex items-center gap-1 shrink-0">
          <button
            type="button"
            onClick={() => onAdjustMinutes(-1)}
            disabled={isRunning || durationMs <= 60000}
            aria-label="Decrease timer by 1 minute"
            className="inline-flex items-center justify-center w-7 h-7 rounded-md border border-slate-900/12 bg-white/75 text-slate-700 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed dark:border-white/12 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0067C0] dark:focus-visible:outline-[#4CC2FF]"
          >
            <Minus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => onAdjustMinutes(1)}
            disabled={isRunning || durationMs >= 180 * 60000}
            aria-label="Increase timer by 1 minute"
            className="inline-flex items-center justify-center w-7 h-7 rounded-md border border-slate-900/12 bg-white/75 text-slate-700 hover:bg-white disabled:opacity-40 disabled:cursor-not-allowed dark:border-white/12 dark:bg-white/[0.06] dark:text-slate-200 dark:hover:bg-white/[0.12] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0067C0] dark:focus-visible:outline-[#4CC2FF]"
          >
            <Plus className="w-3.5 h-3.5" aria-hidden="true" />
          </button>
        </div>
      </div>

      {/* Preset durations */}
      <div className="mt-2 grid grid-cols-4 gap-1">
        {PRESET_MINUTES.map((minutes) => {
          const isSelected = durationMs === minutes * 60000;
          return (
            <button
              key={minutes}
              type="button"
              onClick={() => onSelectPresetMinutes(minutes)}
              disabled={isRunning}
              aria-pressed={isSelected}
              className={`h-6 rounded text-[11px] font-medium transition-colors whitespace-nowrap disabled:opacity-45 disabled:cursor-not-allowed focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0067C0] dark:focus-visible:outline-[#4CC2FF] ${
                isSelected
                  ? 'bg-slate-900/10 text-slate-900 font-semibold dark:bg-white/15 dark:text-white'
                  : 'bg-slate-900/[0.04] text-slate-600 hover:bg-slate-900/[0.08] hover:text-slate-900 dark:bg-white/[0.05] dark:text-slate-300 dark:hover:bg-white/[0.1] dark:hover:text-white'
              }`}
            >
              {minutes}m
            </button>
          );
        })}
      </div>

      {/* Start/Pause & Reset */}
      <div className="mt-2 grid grid-cols-2 gap-1.5">
        <button
          type="button"
          onClick={onStartPause}
          className="inline-flex items-center justify-center gap-1.5 h-8 px-2.5 rounded-md text-xs font-semibold transition-colors whitespace-nowrap shrink-0 bg-[#0067C0] hover:bg-[#005A9E] text-white dark:bg-[#4CC2FF] dark:hover:bg-[#38B6F6] dark:text-[#081420] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0067C0] dark:focus-visible:outline-[#4CC2FF]"
        >
          {isRunning ? (
            <Pause className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          ) : (
            <Play className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          )}
          <span>{primaryLabel}</span>
        </button>

        <button
          type="button"
          onClick={onReset}
          disabled={!isModified && !isRunning}
          className="inline-flex items-center justify-center gap-1.5 h-8 px-2.5 rounded-md text-xs font-medium border transition-colors whitespace-nowrap shrink-0 border-slate-900/12 bg-transparent text-slate-700 hover:bg-slate-900/[0.05] disabled:opacity-45 disabled:cursor-not-allowed dark:border-white/12 dark:text-slate-200 dark:hover:bg-white/[0.08] focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#0067C0] dark:focus-visible:outline-[#4CC2FF]"
        >
          <RotateCcw className="w-3 h-3 shrink-0" aria-hidden="true" />
          <span>Reset</span>
        </button>
      </div>

      {/* Countdown progress hairline */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[2px] bg-slate-900/[0.06] dark:bg-white/[0.08] overflow-hidden"
      >
        <div
          className="h-full bg-[#0067C0]/65 dark:bg-[#4CC2FF]/75"
          style={{ width: `${Math.min(100, Math.max(0, progressPercent))}%` }}
        />
      </div>
    </section>
  );
};
