import test from 'node:test';
import assert from 'node:assert/strict';
import {
  adjustDurationMs,
  formatClockTime,
  formatCountdownMs,
  formatShortHeaderDate,
  getLocalDateKey,
} from './time';
import { DAILY_MOTIVATIONAL_QUOTES, getDailyQuote } from './quotes';
import {
  clampWidgetPosition,
  clampWidgetWidth,
  getDefaultTopRightPosition,
  MAX_WIDGET_WIDTH,
  MIN_WIDGET_WIDTH,
} from './widgetGeometry';

test('formatClockTime formats 12-hour time accurately', () => {
  const midnight = new Date(2026, 11, 17, 0, 5, 9);
  const clockMidnight = formatClockTime(midnight);
  assert.equal(clockMidnight.main, '12:05');
  assert.equal(clockMidnight.seconds, '09');
  assert.equal(clockMidnight.period, 'AM');

  const afternoon = new Date(2026, 11, 17, 15, 42, 7);
  const clockAfternoon = formatClockTime(afternoon);
  assert.equal(clockAfternoon.main, '3:42');
  assert.equal(clockAfternoon.seconds, '07');
  assert.equal(clockAfternoon.period, 'PM');
});

test('formatShortHeaderDate produces single compact header date', () => {
  const morning = new Date(2026, 11, 17, 8, 15, 0);
  assert.equal(formatShortHeaderDate(morning), 'Thu, Dec 17');
  assert.equal(getLocalDateKey(morning), '2026-12-17');
});

test('formatCountdownMs formats countdown durations with ceiling seconds', () => {
  assert.deepEqual(formatCountdownMs(0), {
    text: '00:00',
    totalSeconds: 0,
    isFinished: true,
  });

  assert.deepEqual(formatCountdownMs(300000), {
    text: '05:00',
    totalSeconds: 300,
    isFinished: false,
  });

  assert.deepEqual(formatCountdownMs(299001), {
    text: '05:00',
    totalSeconds: 300,
    isFinished: false,
  });

  assert.deepEqual(formatCountdownMs(299000), {
    text: '04:59',
    totalSeconds: 299,
    isFinished: false,
  });

  assert.deepEqual(formatCountdownMs(3661000), {
    text: '1:01:01',
    totalSeconds: 3661,
    isFinished: false,
  });
});

test('adjustDurationMs clamps countdown minutes between 1 and 180', () => {
  assert.equal(adjustDurationMs(5 * 60000, -1), 4 * 60000);
  assert.equal(adjustDurationMs(1 * 60000, -1), 1 * 60000);
  assert.equal(adjustDurationMs(180 * 60000, 1), 180 * 60000);
  assert.equal(adjustDurationMs(15 * 60000, 5), 20 * 60000);
});

test('getDailyQuote is deterministic per local calendar day and quotes are short', () => {
  const morning = new Date(2026, 11, 17, 6, 0, 0);
  const night = new Date(2026, 11, 17, 23, 59, 0);
  const nextDay = new Date(2026, 11, 18, 0, 1, 0);

  const q1 = getDailyQuote(morning);
  const q2 = getDailyQuote(night);
  const q3 = getDailyQuote(nextDay);

  assert.deepEqual(q1.quote, q2.quote);
  assert.notEqual(q1.dateKey, q3.dateKey);

  for (const quote of DAILY_MOTIVATIONAL_QUOTES) {
    const wordCount = quote.text.trim().split(/\s+/).length;
    assert.ok(wordCount <= 16, `Quote too long (${wordCount} words): ${quote.text}`);
  }
});

test('widget geometry places widget at top-right and clamps position and width', () => {
  assert.equal(clampWidgetWidth(100, 1440), MIN_WIDGET_WIDTH);
  assert.equal(clampWidgetWidth(900, 1440), MAX_WIDGET_WIDTH);
  assert.equal(clampWidgetWidth(420, 390), 366);

  const topRight = getDefaultTopRightPosition(1440, 284);
  assert.deepEqual(topRight, { x: 1144, y: 12 });

  assert.deepEqual(clampWidgetPosition({ x: -50, y: 2000 }, 1440, 900, 284, 270), {
    x: 12,
    y: 618,
  });
});
