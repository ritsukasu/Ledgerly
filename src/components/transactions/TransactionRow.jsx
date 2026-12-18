import { ArrowDownLeft, ArrowUpRight, Pencil, PencilLine, Trash2 } from 'lucide-react';
import Money from '../ui/Money.jsx';
import { IconButton } from '../ui/Button.jsx';
import { formatDate } from '../../utils/date.js';

export function TypeIcon({ type }) {
  const income = type === 'income';
  const Icon = income ? ArrowDownLeft : ArrowUpRight;
  return (
    <span
      className={`flex size-8 shrink-0 items-center justify-center rounded-lg ${income ? 'bg-income-soft text-income' : 'bg-elevated text-ink-2'}`}
      aria-label={income ? 'Income' : 'Expense'}
    >
      <Icon size={15} aria-hidden />
    </span>
  );
}

export function TransactionTableRow({ item, onInlineEdit, onEdit, onDelete }) {
  const signed = item.type === 'income' ? item.amount : -item.amount;
  return (
    <tr className="group border-t border-subtle transition-colors hover:bg-canvas">
      <td className="num py-3 pr-2 pl-5 text-sm whitespace-nowrap text-ink-2">{formatDate(item.date)}</td>
      <td className="px-2 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <TypeIcon type={item.type} />
          <div className="min-w-0">
            <p className="truncate text-sm font-semibold text-ink">{item.note || item.category}</p>
            <p className="truncate text-xs text-muted">{item.method}</p>
          </div>
        </div>
      </td>
      <td className="px-2 py-3 text-sm whitespace-nowrap text-ink-2">{item.category}</td>
      <td className="px-2 py-3 text-right text-sm font-semibold whitespace-nowrap">
        <Money cents={signed} signed tone={item.type === 'income' ? 'income' : undefined} />
      </td>
      <td className="py-3 pr-4 pl-2">
        <div className="flex justify-end gap-0.5 opacity-100 transition-opacity lg:opacity-0 lg:group-focus-within:opacity-100 lg:group-hover:opacity-100">
          <IconButton icon={PencilLine} label={`Quick edit ${item.note || item.category}`} onClick={() => onInlineEdit(item)} />
          <IconButton icon={Pencil} label={`Edit all details of ${item.note || item.category}`} onClick={() => onEdit(item)} />
          <IconButton icon={Trash2} label={`Delete ${item.note || item.category}`} onClick={() => onDelete(item)} className="hover:text-expense" />
        </div>
      </td>
    </tr>
  );
}

export function TransactionListItem({ item, onEdit, onDelete, compact = false }) {
  const signed = item.type === 'income' ? item.amount : -item.amount;
  return (
    <li className="flex items-center gap-3 py-3">
      <TypeIcon type={item.type} />
      <button type="button" onClick={() => onEdit(item)} className="min-w-0 flex-1 rounded-md text-left" aria-label={`Edit ${item.note || item.category}`}>
        <p className="truncate text-sm font-semibold text-ink">{item.note || item.category}</p>
        <p className="num truncate text-xs text-muted">
          {item.category} · {formatDate(item.date, { month: 'short', day: 'numeric' })}
        </p>
      </button>
      <Money cents={signed} signed tone={item.type === 'income' ? 'income' : undefined} className="text-sm font-semibold whitespace-nowrap" />
      {!compact && <IconButton icon={Trash2} label={`Delete ${item.note || item.category}`} onClick={() => onDelete(item)} className="-mr-2 hover:text-expense" />}
    </li>
  );
}
