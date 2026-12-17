import React from 'react';
import { getDailyQuote } from '../utils/quotes';

interface DailyQuotePanelProps {
  now: Date;
}

export const DailyQuotePanel: React.FC<DailyQuotePanelProps> = ({ now }) => {
  const { quote } = getDailyQuote(now);

  return (
    <section aria-label="Daily motivational quote" className="px-3.5 py-2.5">
      <p
        data-testid="daily-quote-text"
        className="text-[13px] font-medium text-slate-900 dark:text-slate-50 leading-snug text-balance"
      >
        “{quote.text}”
      </p>
    </section>
  );
};
