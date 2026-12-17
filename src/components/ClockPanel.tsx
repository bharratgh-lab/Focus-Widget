import React from 'react';
import { formatClockTime } from '../utils/time';

interface ClockPanelProps {
  now: Date;
}

export const ClockPanel: React.FC<ClockPanelProps> = ({ now }) => {
  const clock = formatClockTime(now);
  const minuteProgressPercent = (clock.secondsNum / 60) * 100;

  return (
    <section
      aria-label="Current time"
      className="relative px-3.5 py-3 flex items-center justify-center"
    >
      <div
        data-testid="live-clock-display"
        className="flex items-baseline justify-center gap-1.5 select-none"
      >
        <span className="font-clock-display text-[2.2rem] font-extrabold tracking-tight text-slate-900 dark:text-slate-50 leading-none">
          {clock.main}
        </span>

        <span
          data-testid="live-clock-seconds"
          className="font-clock-display text-base font-bold text-slate-500 dark:text-slate-400 leading-none"
        >
          :{clock.seconds}
        </span>

        <span
          data-testid="live-clock-period"
          className="text-xs font-bold tracking-wide text-[#0067C0] dark:text-[#4CC2FF]"
        >
          {clock.period}
        </span>
      </div>

      {/* Minute progress hairline */}
      <div
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[2px] bg-slate-900/[0.06] dark:bg-white/[0.08] overflow-hidden"
      >
        <div
          className="h-full bg-[#0067C0]/65 dark:bg-[#4CC2FF]/75"
          style={{ width: `${Math.min(100, Math.max(0, minuteProgressPercent))}%` }}
        />
      </div>
    </section>
  );
};
