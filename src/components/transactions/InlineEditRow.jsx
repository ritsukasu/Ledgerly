import { useState } from 'react';
import { Check, X } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.jsx';
import { useToast } from '../ui/Toast.jsx';
import { categoriesFor } from '../../data/categories.js';
import { centsToInput, validateAmount } from '../../utils/money.js';
import { isValidISODate } from '../../utils/date.js';
import { IconButton } from '../ui/Button.jsx';

export default function InlineEditRow({ item, onDone }) {
  const { dispatch } = useFinance();
  const { show } = useToast();
  const [draft, setDraft] = useState({ ...item, amount: centsToInput(item.amount) });
  const [error, setError] = useState('');
  const set = (key) => (e) => setDraft((d) => ({ ...d, [key]: e.target.value }));

  const save = () => {
    const amount = validateAmount(draft.amount);
    if (amount.error) return setError(amount.error);
    if (!isValidISODate(draft.date)) return setError('Pick a valid date.');
    dispatch({ type: 'transaction/update', item: { ...item, ...draft, amount: amount.cents, note: draft.note.trim() } });
    show({ message: 'Transaction updated.', tone: 'success' });
    onDone();
  };

  const onKeyDown = (e) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      save();
    } else if (e.key === 'Escape') {
      e.stopPropagation();
      onDone();
    }
  };

  const cell = 'h-9 rounded-md border border-subtle bg-surface px-2 text-sm focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20';

  return (
    <tr className="bg-accent-soft/60" onKeyDown={onKeyDown}>
      <td className="py-2 pr-2 pl-5">
        <input type="date" aria-label="Date" value={draft.date} onChange={set('date')} className={`${cell} num w-36`} />
      </td>
      <td className="px-2 py-2" colSpan={2}>
        <div className="flex gap-2">
          <select aria-label="Category" value={draft.category} onChange={set('category')} className={`${cell} w-36`}>
            {categoriesFor(item.type).map((c) => (
              <option key={c}>{c}</option>
            ))}
          </select>
          <input aria-label="Note" value={draft.note} onChange={set('note')} maxLength={200} className={`${cell} min-w-0 flex-1`} autoFocus />
        </div>
        {error && (
          <p role="alert" className="mt-1 text-xs font-medium text-expense">
            {error}
          </p>
        )}
      </td>
      <td className="px-2 py-2">
        <input
          aria-label="Amount"
          aria-invalid={error ? 'true' : undefined}
          inputMode="decimal"
          value={draft.amount}
          onChange={set('amount')}
          className={`${cell} num w-28 text-right`}
        />
      </td>
      <td className="py-2 pr-4 pl-2">
        <div className="flex justify-end gap-1">
          <IconButton icon={Check} label="Save changes" onClick={save} className="text-accent" />
          <IconButton icon={X} label="Cancel editing" onClick={onDone} />
        </div>
      </td>
    </tr>
  );
}
