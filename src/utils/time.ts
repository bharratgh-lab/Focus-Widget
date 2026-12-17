export interface FormattedClock {
  main: string;
  seconds: string;
  period: string;
  hours24: number;
  minutes: number;
  secondsNum: number;
}

export interface FormattedCountdown {
  text: string;
  totalSeconds: number;
  isFinished: boolean;
}

function pad2(value: number): string {
  return String(Math.floor(Math.max(0, value))).padStart(2, '0');
}

export function getLocalDateKey(date: Date): string {
  const year = date.getFullYear();
  const month = pad2(date.getMonth() + 1);
  const day = pad2(date.getDate());
  return `${year}-${month}-${day}`;
}

export function formatShortHeaderDate(date: Date): string {
  return new Intl.DateTimeFormat('en-US', {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  }).format(date);
}

export function formatClockTime(date: Date): FormattedClock {
  const hours24 = date.getHours();
  const minutes = date.getMinutes();
  const secondsNum = date.getSeconds();

  const period = hours24 >= 12 ? 'PM' : 'AM';
  const displayHour = hours24 % 12 === 0 ? 12 : hours24 % 12;
  const main = `${displayHour}:${pad2(minutes)}`;

  return {
    main,
    seconds: pad2(secondsNum),
    period,
    hours24,
    minutes,
    secondsNum,
  };
}

export function formatCountdownMs(ms: number): FormattedCountdown {
  const safeMs = Math.max(0, ms);
  const totalSeconds = safeMs === 0 ? 0 : Math.ceil(safeMs / 1000);
  const seconds = totalSeconds % 60;
  const totalMinutes = Math.floor(totalSeconds / 60);
  const minutes = totalMinutes % 60;
  const hours = Math.floor(totalMinutes / 60);

  const text =
    hours > 0
      ? `${hours}:${pad2(minutes)}:${pad2(seconds)}`
      : `${pad2(minutes)}:${pad2(seconds)}`;

  return {
    text,
    totalSeconds,
    isFinished: safeMs === 0,
  };
}

export function adjustDurationMs(
  currentMs: number,
  deltaMinutes: number,
  minMinutes = 1,
  maxMinutes = 180,
): number {
  const currentMinutes = Math.max(minMinutes, Math.round(currentMs / 60000));
  const nextMinutes = Math.min(maxMinutes, Math.max(minMinutes, currentMinutes + deltaMinutes));
  return nextMinutes * 60000;
}
