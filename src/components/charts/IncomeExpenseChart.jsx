import { useState } from 'react';
import { useFinance } from '../../context/FinanceContext.jsx';
import { monthLabel } from '../../utils/date.js';
import { niceTicks, useElementSize } from './useElementWidth.js';

const pad = { top: 16, right: 8, bottom: 32, left: 56 };

export default function IncomeExpenseChart({ data }) {
  const { money, privacy } = useFinance();
  const [ref, { width, height }] = useElementSize();
  const [active, setActive] = useState(null);

  const maxValue = Math.max(0, ...data.flatMap((d) => [d.income, d.expense]));
  const ticks = niceTicks(maxValue);
  const top = ticks[ticks.length - 1] || 1;
  const innerW = Math.max(1, width - pad.left - pad.right);
  const innerH = height - pad.top - pad.bottom;
  const groupW = innerW / data.length;
  const barW = Math.min(28, Math.max(8, groupW * 0.26));
  const gap = Math.min(6, barW * 0.25);
  const y = (v) => pad.top + innerH - (v / top) * innerH;
  const hovered = active === null ? null : data[active];
  const tooltipLeft = active === null ? 0 : pad.left + groupW * active + groupW / 2;

  return (
    <div ref={ref} className="relative min-h-[260px] w-full flex-1">
      <svg width={width} height={height} role="img" aria-label="Monthly income versus expenses bar chart" className="absolute inset-0 block overflow-visible">
        {ticks.map((t) => (
          <g key={t}>
            <line x1={pad.left} x2={width - pad.right} y1={y(t)} y2={y(t)} stroke="#E5E7EB" strokeDasharray={t === 0 ? undefined : '3 4'} />
            <text
              x={pad.left - 10}
              y={y(t)}
              dy="0.32em"
              textAnchor="end"
              className={`num fill-[#6B7280] text-[11px] ${privacy ? 'privacy-blur' : ''}`}
            >
              {money(t, { compact: true })}
            </text>
          </g>
        ))}
        {data.map((d, i) => {
          const cx = pad.left + groupW * i + groupW / 2;
          const dim = active !== null && active !== i;
          return (
            <g
              key={d.key}
              tabIndex={0}
              role="button"
              aria-label={`${monthLabel(d.key)}: income ${privacy ? 'hidden' : money(d.income)}, expenses ${privacy ? 'hidden' : money(d.expense)}`}
              onMouseEnter={() => setActive(i)}
              onMouseLeave={() => setActive(null)}
              onFocus={() => setActive(i)}
              onBlur={() => setActive(null)}
              className="cursor-default outline-none"
              style={{ opacity: dim ? 0.45 : 1, transition: 'opacity .15s' }}
            >
              <rect x={pad.left + groupW * i} y={pad.top} width={groupW} height={innerH} fill={active === i ? '#F1F3F5' : 'transparent'} rx={6} />
              <rect
                className="chart-bar"
                x={cx - barW - gap / 2}
                y={y(d.income)}
                width={barW}
                height={Math.max(0, y(0) - y(d.income))}
                rx={Math.min(4, barW / 4)}
                fill="#15803D"
              />
              <rect
                className="chart-bar"
                x={cx + gap / 2}
                y={y(d.expense)}
                width={barW}
                height={Math.max(0, y(0) - y(d.expense))}
                rx={Math.min(4, barW / 4)}
                fill="#B91C1C"
              />
              <text x={cx} y={height - 10} textAnchor="middle" className="fill-[#4B5563] text-[12px] font-medium">
                {monthLabel(d.key, 'short')}
              </text>
            </g>
          );
        })}
      </svg>
      {hovered && (
        <div
          className="pointer-events-none absolute top-2 z-10 w-48 -translate-x-1/2 rounded-lg border border-subtle bg-surface p-3 text-xs shadow-lg shadow-black/5"
          style={{ left: Math.min(Math.max(tooltipLeft, 100), width - 100) }}
        >
          <p className="mb-2 font-semibold text-ink">{monthLabel(hovered.key)}</p>
          {[
            ['Income', hovered.income, 'bg-income'],
            ['Expenses', hovered.expense, 'bg-expense'],
          ].map(([label, value, dot]) => (
            <div key={label} className="flex items-center justify-between gap-3 py-0.5">
              <span className="flex items-center gap-2 text-ink-2">
                <span className={`size-2 rounded-full ${dot}`} />
                {label}
              </span>
              <span className={`num font-semibold text-ink ${privacy ? 'privacy-blur' : ''}`}>{money(value)}</span>
            </div>
          ))}
          <div className="mt-1.5 flex justify-between border-t border-subtle pt-1.5">
            <span className="text-ink-2">Net</span>
            <span className={`num font-semibold ${hovered.income - hovered.expense >= 0 ? 'text-income' : 'text-expense'} ${privacy ? 'privacy-blur' : ''}`}>
              {money(hovered.income - hovered.expense, { signed: true })}
            </span>
          </div>
        </div>
      )}
    </div>
  );
}
