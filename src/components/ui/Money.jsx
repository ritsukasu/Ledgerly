import { useFinance } from '../../context/FinanceContext.jsx';

export default function Money({ cents, signed = false, compact = false, tone, className = '' }) {
  const { money, privacy } = useFinance();
  const toneClass = { income: 'text-income', expense: 'text-expense', accent: 'text-accent' }[tone] ?? '';
  return (
    <span className={`num ${toneClass} ${privacy ? 'privacy-blur' : ''} ${className}`} aria-label={privacy ? 'Hidden amount' : undefined}>
      {money(cents, { signed, compact })}
    </span>
  );
}
