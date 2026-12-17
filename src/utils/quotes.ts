import { getLocalDateKey } from './time';

export interface DailyQuote {
  text: string;
  author: string;
}

export const DAILY_MOTIVATIONAL_QUOTES: readonly DailyQuote[] = [
  { text: 'Small daily progress compounds into extraordinary work.', author: 'James Clear' },
  { text: 'Start where you are. Use what you have. Do what you can.', author: 'Arthur Ashe' },
  { text: 'Discipline is choosing what you want most over what you want now.', author: 'Abraham Lincoln' },
  { text: 'Action is the foundational key to all success.', author: 'Pablo Picasso' },
  { text: 'Do the hard things first while your mind is clear.', author: 'Brian Tracy' },
  { text: 'Focus is saying no to a hundred good ideas.', author: 'Steve Jobs' },
  { text: 'Consistency beats intensity when building anything that lasts.', author: 'Bruce Lee' },
  { text: 'Well begun is half done.', author: 'Aristotle' },
  { text: 'Make each day your masterpiece.', author: 'John Wooden' },
  { text: 'Simplicity is about subtracting the obvious and adding the meaningful.', author: 'John Maeda' },
  { text: 'Don’t watch the clock; do what it does. Keep going.', author: 'Sam Levenson' },
  { text: 'Clarity precedes mastery.', author: 'Robin Sharma' },
  { text: 'You do not rise to the level of your goals; you fall to your systems.', author: 'James Clear' },
  { text: 'Energy flows where attention goes.', author: 'Tony Robbins' },
  { text: 'The best way out is always through.', author: 'Robert Frost' },
  { text: 'Done is better than perfect when momentum matters.', author: 'Sheryl Sandberg' },
  { text: 'Patience and persistence have a magical effect before which difficulties vanish.', author: 'John Quincy Adams' },
  { text: 'Work quietly. Let your finished craft speak.', author: 'Frank Ocean' },
  { text: 'Every minute you plan saves ten in execution.', author: 'Brian Tracy' },
  { text: 'Courage is not the absence of fear, but moving forward anyway.', author: 'Mark Twain' },
  { text: 'Quality is never an accident; it is always the result of high intention.', author: 'John Ruskin' },
  { text: 'Protect your focus like your most valuable possession.', author: 'Cal Newport' },
  { text: 'What you do today shapes who you become tomorrow.', author: 'Ralph Marston' },
  { text: 'Stay curious, stay humble, keep shipping.', author: 'Satya Nadella' },
  { text: 'Turn obstacles into raw material for growth.', author: 'Marcus Aurelius' },
  { text: 'One focused hour beats four distracted ones.', author: 'Cal Newport' },
  { text: 'Great things are done by a series of small things brought together.', author: 'Vincent van Gogh' },
  { text: 'Begin before you feel completely ready.', author: 'Marie Forleo' },
  { text: 'Simplicity is the ultimate sophistication.', author: 'Leonardo da Vinci' },
  { text: 'Mastery demands showing up on ordinary days.', author: 'George Leonard' },
  { text: 'Your future is created by what you do today, not tomorrow.', author: 'Robert Kiyosaki' },
  { text: 'Move with purpose, not merely speed.', author: 'Seneca' },
  { text: 'Steady rhythm carries you further than bursts of haste.', author: 'Aesop' },
  { text: 'Win the morning, and the day follows.', author: 'Tim Ferriss' },
  { text: 'Excellence is a habit, not an isolated act.', author: 'Will Durant' },
  { text: 'Clear your desk, clear your mind, begin the next step.', author: 'David Allen' },
  { text: 'Calm focus outperforms frantic effort every time.', author: 'Greg McKeown' },
  { text: 'If it matters to you, make time for it today.', author: 'Carl Jung' },
  { text: 'Direction matters far more than velocity.', author: 'Stephen Covey' },
  { text: 'Keep your promises to yourself first.', author: 'Ed Mylett' },
  { text: 'Little by little, a little becomes a lot.', author: 'Tanzanian Proverb' },
  { text: 'Focus on the next right step, not the whole staircase.', author: 'Martin Luther King Jr.' },
];

export function hashDateKey(dateKey: string): number {
  let hash = 2166136261;
  for (let i = 0; i < dateKey.length; i += 1) {
    hash ^= dateKey.charCodeAt(i);
    hash = Math.imul(hash, 16777619);
  }
  return hash >>> 0;
}

export function getDailyQuote(date: Date): { quote: DailyQuote; dateKey: string; shortDateLabel: string } {
  const dateKey = getLocalDateKey(date);
  const index = hashDateKey(dateKey) % DAILY_MOTIVATIONAL_QUOTES.length;
  const shortDateLabel = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
  }).format(date);

  return {
    quote: DAILY_MOTIVATIONAL_QUOTES[index],
    dateKey,
    shortDateLabel,
  };
}
