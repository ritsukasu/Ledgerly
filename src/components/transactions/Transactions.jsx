import { useMemo, useState } from 'react';
import { ArrowDown, ArrowUp, ArrowUpDown, Plus, Receipt, Search, SearchX, X } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.jsx';
import { useTransactionActions } from './useTransactionActions.js';
import { TransactionListItem, TransactionTableRow } from './TransactionRow.jsx';
import InlineEditRow from './InlineEditRow.jsx';
import PageHeader from '../ui/PageHeader.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import Button from '../ui/Button.jsx';
import Input, { Select } from '../ui/Input.jsx';
import Money from '../ui/Money.jsx';
import { allCategories } from '../../data/categories.js';
import { monthKey, monthLabel } from '../../utils/date.js';
import { totals } from '../../utils/finance.js';

const pageSize = 25;
const defaultFilters = { query: '', type: 'all', category: 'all', month: 'all' };
const columns = [
  { key: 'date', label: 'Date', className: 'pl-5 pr-2 w-36' },
  { key: 'note', label: 'Description', className: 'px-2' },
  { key: 'category', label: 'Category', className: 'px-2 w-40' },
  { key: 'amount', label: 'Amount', className: 'px-2 text-right w-36' },
];

function compare(a, b, key) {
  if (key === 'amount') {
    const sa = a.type === 'income' ? a.amount : -a.amount;
    const sb = b.type === 'income' ? b.amount : -b.amount;
    return sa - sb;
  }
  if (key === 'note') return (a.note || a.category).localeCompare(b.note || b.category);
  if (key === 'category') return a.category.localeCompare(b.category);
  return a.date.localeCompare(b.date) || a.createdAt - b.createdAt;
}

export default function Transactions({ onAdd, onEdit }) {
  const { state } = useFinance();
  const { remove } = useTransactionActions();
  const [filters, setFilters] = useState(defaultFilters);
  const [sort, setSort] = useState({ key: 'date', dir: 'desc' });
  const [limit, setLimit] = useState(pageSize);
  const [inlineId, setInlineId] = useState(null);

  const months = useMemo(
    () => [...new Set(state.transactions.map((t) => monthKey(t.date)))].sort().reverse(),
    [state.transactions],
  );
  const categories = useMemo(() => {
    const used = new Set(state.transactions.map((t) => t.category));
    return [...allCategories.filter((c) => used.has(c)), ...[...used].filter((c) => !allCategories.includes(c))];
  }, [state.transactions]);

  const filtered = useMemo(() => {
    const q = filters.query.trim().toLowerCase();
    const list = state.transactions.filter(
      (t) =>
        (filters.type === 'all' || t.type === filters.type) &&
        (filters.category === 'all' || t.category === filters.category) &&
        (filters.month === 'all' || monthKey(t.date) === filters.month) &&
        (!q || [t.note, t.category, t.method, (t.amount / 100).toFixed(2)].some((v) => v.toLowerCase().includes(q))),
    );
    const dir = sort.dir === 'asc' ? 1 : -1;
    return list.sort((a, b) => compare(a, b, sort.key) * dir);
  }, [state.transactions, filters, sort]);

  const summary = useMemo(() => totals(filtered), [filtered]);
  const isFiltered = JSON.stringify(filters) !== JSON.stringify(defaultFilters);
  const visible = filtered.slice(0, limit);

  const update = (key) => (e) => {
    setFilters((f) => ({ ...f, [key]: e.target.value }));
    setLimit(pageSize);
  };
  const toggleSort = (key) =>
    setSort((s) => (s.key === key ? { key, dir: s.dir === 'asc' ? 'desc' : 'asc' } : { key, dir: key === 'note' || key === 'category' ? 'asc' : 'desc' }));
  const reset = () => {
    setFilters(defaultFilters);
    setLimit(pageSize);
  };

  return (
    <>
      <PageHeader
        title="Transactions"
        description="Search, filter and edit everything you’ve recorded."
        actions={
          <Button variant="primary" icon={Plus} onClick={onAdd}>
            Add transaction
          </Button>
        }
      />

      <div className="card mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[minmax(0,1fr)_150px_180px_180px]">
        <div className="relative sm:col-span-2 lg:col-span-1">
          <Search size={16} aria-hidden className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2 text-muted" />
          <Input
            type="search"
            value={filters.query}
            onChange={update('query')}
            placeholder="Search notes, categories, amounts…"
            aria-label="Search transactions"
            className="pl-9"
          />
        </div>
        <Select value={filters.type} onChange={update('type')} aria-label="Filter by type">
          <option value="all">All types</option>
          <option value="income">Income</option>
          <option value="expense">Expenses</option>
        </Select>
        <Select value={filters.category} onChange={update('category')} aria-label="Filter by category">
          <option value="all">All categories</option>
          {categories.map((c) => (
            <option key={c}>{c}</option>
          ))}
        </Select>
        <Select value={filters.month} onChange={update('month')} aria-label="Filter by month" className="num">
          <option value="all">All months</option>
          {months.map((m) => (
            <option key={m} value={m}>
              {monthLabel(m)}
            </option>
          ))}
        </Select>
      </div>

      <div className="mb-3 flex min-h-8 flex-wrap items-center justify-between gap-x-4 gap-y-2 px-1 text-sm">
        <p className="text-ink-2" aria-live="polite">
          <span className="num font-semibold text-ink">{filtered.length}</span> {filtered.length === 1 ? 'transaction' : 'transactions'}
          {filtered.length > 0 && (
            <>
              <span className="mx-2 text-subtle">|</span>In <Money cents={summary.income} tone="income" className="font-semibold" />
              <span className="mx-2 text-subtle">|</span>Out <Money cents={summary.expense} className="font-semibold text-ink" />
            </>
          )}
        </p>
        {isFiltered && (
          <Button variant="ghost" size="sm" icon={X} onClick={reset}>
            Clear filters
          </Button>
        )}
      </div>

      <div className="card overflow-hidden">
        {state.transactions.length === 0 ? (
          <EmptyState
            icon={Receipt}
            title="No transactions yet"
            message="Add your first income or expense to start seeing where your money goes."
            action={
              <Button variant="primary" icon={Plus} onClick={onAdd}>
                Add transaction
              </Button>
            }
          />
        ) : filtered.length === 0 ? (
          <EmptyState
            icon={SearchX}
            title="No matches"
            message="Nothing fits these filters. Try a different search or clear them."
            action={
              <Button icon={X} onClick={reset}>
                Clear filters
              </Button>
            }
          />
        ) : (
          <>
            <div className="hidden md:block">
              <table className="w-full table-fixed">
                <caption className="sr-only">Transactions, sortable by column</caption>
                <thead className="bg-canvas">
                  <tr>
                    {columns.map((col) => {
                      const active = sort.key === col.key;
                      const Icon = !active ? ArrowUpDown : sort.dir === 'asc' ? ArrowUp : ArrowDown;
                      return (
                        <th
                          key={col.key}
                          scope="col"
                          aria-sort={active ? (sort.dir === 'asc' ? 'ascending' : 'descending') : 'none'}
                          className={`py-2.5 text-left ${col.className}`}
                        >
                          <button
                            type="button"
                            onClick={() => toggleSort(col.key)}
                            className={`eyebrow inline-flex items-center gap-1.5 rounded hover:text-ink ${col.key === 'amount' ? 'flex-row-reverse' : ''} ${active ? 'text-ink' : ''}`}
                          >
                            {col.label}
                            <Icon size={13} aria-hidden className={active ? '' : 'opacity-50'} />
                          </button>
                        </th>
                      );
                    })}
                    <th scope="col" className="w-32 py-2.5 pr-4">
                      <span className="sr-only">Actions</span>
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {visible.map((t) =>
                    inlineId === t.id ? (
                      <InlineEditRow key={t.id} item={t} onDone={() => setInlineId(null)} />
                    ) : (
                      <TransactionTableRow key={t.id} item={t} onInlineEdit={(item) => setInlineId(item.id)} onEdit={onEdit} onDelete={remove} />
                    ),
                  )}
                </tbody>
              </table>
            </div>
            <ul className="divide-y divide-subtle px-4 md:hidden">
              {visible.map((t) => (
                <TransactionListItem key={t.id} item={t} onEdit={onEdit} onDelete={remove} />
              ))}
            </ul>
            {filtered.length > limit && (
              <div className="border-t border-subtle p-3 text-center">
                <Button variant="ghost" size="sm" onClick={() => setLimit((l) => l + pageSize)}>
                  Show {Math.min(pageSize, filtered.length - limit)} more
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </>
  );
}
