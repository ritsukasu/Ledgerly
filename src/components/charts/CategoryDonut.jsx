import { useState } from 'react';
import { useFinance } from '../../context/FinanceContext.jsx';
import { formatPercent } from '../../utils/money.js';

const size = 188;
const stroke = 24;
const radius = (size - stroke) / 2;
const circumference = 2 * Math.PI * radius;
const gapLength = 2;

export default function CategoryDonut({ breakdown, emptyLabel = 'No expenses this month' }) {
  const { money, privacy } = useFinance();
  const [active, setActive] = useState(null);
  const { slices, total } = breakdown;
  const focus = active === null ? null : slices[active];

  let offset = 0;
  const arcs = slices.map((s) => {
    const length = (s.amount / total) * circumference;
    const arc = { ...s, dash: Math.max(0, length - (slices.length > 1 ? gapLength : 0)), offset };
    offset += length;
    return arc;
  });

  return (
    <div className="flex flex-col items-center gap-6 sm:flex-row lg:flex-col">
      <div className="relative shrink-0" style={{ width: size, height: size }}>
        <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} role="img" aria-label="Expense breakdown by category" className="-rotate-90">
          <circle cx={size / 2} cy={size / 2} r={radius} fill="none" stroke="#F1F3F5" strokeWidth={stroke} />
          {total > 0 &&
            arcs.map((a, i) => (
              <circle
                key={a.category}
                cx={size / 2}
                cy={size / 2}
                r={radius}
                fill="none"
                stroke={a.color}
                strokeWidth={active === i ? stroke + 6 : stroke}
                strokeDasharray={`${a.dash} ${circumference - a.dash}`}
                strokeDashoffset={-a.offset}
                opacity={active !== null && active !== i ? 0.35 : 1}
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                style={{ transition: 'stroke-dasharray .5s ease, stroke-dashoffset .5s ease, opacity .15s, stroke-width .15s' }}
              />
            ))}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
          <span className="max-w-full truncate text-xs font-medium text-muted">{focus ? focus.category : 'Total spent'}</span>
          <span className={`kpi mt-0.5 text-lg font-bold text-ink ${privacy ? 'privacy-blur' : ''}`}>{money(focus ? focus.amount : total)}</span>
          {focus && <span className="num text-xs font-medium text-ink-2">{formatPercent(focus.share)}</span>}
        </div>
      </div>
      {total > 0 ? (
        <ul className="w-full min-w-0 flex-1 space-y-1">
          {slices.map((s, i) => (
            <li key={s.category}>
              <button
                type="button"
                onMouseEnter={() => setActive(i)}
                onMouseLeave={() => setActive(null)}
                onFocus={() => setActive(i)}
                onBlur={() => setActive(null)}
                className={`flex w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left text-sm transition-colors ${active === i ? 'bg-elevated' : ''}`}
                aria-label={`${s.category}: ${privacy ? 'hidden amount' : money(s.amount)}, ${formatPercent(s.share)}`}
              >
                <span className="size-2.5 shrink-0 rounded-full" style={{ background: s.color }} />
                <span className="min-w-0 flex-1 truncate text-ink">{s.category}</span>
                <span className="num w-12 text-right text-xs text-ink-2">{formatPercent(s.share, 0)}</span>
                <span className={`num w-24 text-right font-semibold text-ink ${privacy ? 'privacy-blur' : ''}`}>{money(s.amount)}</span>
              </button>
            </li>
          ))}
        </ul>
      ) : (
        <p className="text-sm text-ink-2">{emptyLabel}</p>
      )}
    </div>
  );
}
