import { useMemo, useState } from 'react';
import { ArrowDownLeft, ArrowRight, ArrowUpRight, ChevronLeft, ChevronRight, Landmark, PiggyBank, Radar, Receipt, TrendingDown, TrendingUp } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.jsx';
import { useTransactionActions } from '../transactions/useTransactionActions.js';
import { TransactionListItem } from '../transactions/TransactionRow.jsx';
import KpiCard from './KpiCard.jsx';
import IncomeExpenseChart from '../charts/IncomeExpenseChart.jsx';
import CategoryDonut from '../charts/CategoryDonut.jsx';
import PageHeader from '../ui/PageHeader.jsx';
import Card from '../ui/Card.jsx';
import Badge from '../ui/Badge.jsx';
import Money from '../ui/Money.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import Button, { IconButton } from '../ui/Button.jsx';
import { currentMonthKey, monthLabel, renewalLabel, shiftMonthKey } from '../../utils/date.js';
import { formatPercent, percent } from '../../utils/money.js';
import { categoryBreakdown, chartMonthCount, monthSummary, monthlyBurn, monthlySeries, totals, withRenewal } from '../../utils/finance.js';

function Change({ current, previous, invert = false }) {
  const change = percent(current - previous, previous);
  if (change === null) return <span>No data for the previous month</span>;
  const up = change >= 0;
  const good = invert ? !up : up;
  return (
    <span className="flex items-center gap-1.5">
      <Badge tone={Math.abs(change) < 0.05 ? 'neutral' : good ? 'income' : 'expense'} icon={up ? TrendingUp : TrendingDown}>
        {up ? '+' : '−'}
        {formatPercent(Math.abs(change))}
      </Badge>
      <span className="vs">vs last month</span>
    </span>
  );
}

export default function Dashboard({ onAdd, onEdit, onNavigate }) {
  const { state, privacy } = useFinance();
  const { remove } = useTransactionActions();
  const thisMonth = currentMonthKey();
  const [month, setMonth] = useState(thisMonth);
  const { transactions, subscriptions } = state;

  const all = useMemo(() => totals(transactions), [transactions]);
  const current = useMemo(() => monthSummary(transactions, month), [transactions, month]);
  const previous = useMemo(() => monthSummary(transactions, shiftMonthKey(month, -1)), [transactions, month]);
  const series = useMemo(() => monthlySeries(transactions, month, chartMonthCount(transactions, month)), [transactions, month]);
  const breakdown = useMemo(() => categoryBreakdown(transactions, month), [transactions, month]);
  const recent = useMemo(
    () => [...transactions].sort((a, b) => b.date.localeCompare(a.date) || b.createdAt - a.createdAt).slice(0, 6),
    [transactions],
  );
  const upcoming = useMemo(
    () => subscriptions.filter((s) => s.active).map((s) => withRenewal(s)).sort((a, b) => a.daysUntil - b.daysUntil).slice(0, 4),
    [subscriptions],
  );
  const burn = monthlyBurn(subscriptions);

  const monthPicker = (
    <div className="flex items-center gap-1 rounded-lg border border-subtle bg-surface p-1">
      <IconButton icon={ChevronLeft} label="Previous month" onClick={() => setMonth((m) => shiftMonthKey(m, -1))} className="size-8" />
      <span className="num min-w-32 text-center text-sm font-semibold text-ink" aria-live="polite">
        {monthLabel(month)}
      </span>
      <IconButton
        icon={ChevronRight}
        label="Next month"
        onClick={() => setMonth((m) => shiftMonthKey(m, 1))}
        disabled={month >= thisMonth}
        className="size-8"
      />
    </div>
  );

  return (
    <>
      <PageHeader title="Overview" description="Your money at a glance — everything stays on this device." actions={monthPicker} />

      <div className="grid grid-cols-2 gap-3 sm:gap-4 xl:grid-cols-4">
        <KpiCard
          className="col-span-2 sm:col-span-1"
          label="Total balance"
          icon={Landmark}
          iconClassName="bg-accent-soft text-accent"
          value={<Money cents={all.net} />}
          footer={`Across ${transactions.length} transaction${transactions.length === 1 ? '' : 's'}`}
        />
        <KpiCard
          label="Monthly income"
          icon={ArrowDownLeft}
          iconClassName="bg-income-soft text-income"
          value={<Money cents={current.income} />}
          footer={<Change current={current.income} previous={previous.income} />}
        />
        <KpiCard
          label="Monthly expenses"
          icon={ArrowUpRight}
          iconClassName="bg-expense-soft text-expense"
          value={<Money cents={current.expense} />}
          footer={<Change current={current.expense} previous={previous.expense} invert />}
        />
        <KpiCard
          className="col-span-2 sm:col-span-1"
          label="Net savings rate"
          icon={PiggyBank}
          value={
            <span className={`num ${current.savingsRate === null ? 'text-muted' : current.savingsRate < 0 ? 'text-expense' : 'text-ink'}`}>
              {formatPercent(current.savingsRate)}
            </span>
          }
          footer={
            current.savingsRate === null ? (
              'No income recorded this month'
            ) : (
              <span>
                Net <Money cents={current.net} signed tone={current.net >= 0 ? 'income' : 'expense'} className="font-semibold" /> this month
              </span>
            )
          }
        />
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Card
          className="flex flex-col lg:col-span-3"
          title="Income vs. expenses"
          description={`Last ${series.length} months`}
          action={
            <div className="flex items-center gap-3 pt-1 text-xs font-medium text-ink-2">
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-income" />
                Income
              </span>
              <span className="flex items-center gap-1.5">
                <span className="size-2.5 rounded-sm bg-expense" />
                Expenses
              </span>
            </div>
          }
          bodyClassName="flex flex-1 flex-col px-3 pt-4 pb-4 sm:px-5"
        >
          <IncomeExpenseChart data={series} />
        </Card>
        <Card className="lg:col-span-2" title="Spending by category" description={monthLabel(month)}>
          <CategoryDonut breakdown={breakdown} emptyLabel={`No expenses recorded in ${monthLabel(month)}.`} />
        </Card>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-4 lg:grid-cols-5">
        <Card
          className="lg:col-span-3"
          title="Recent transactions"
          action={
            <Button variant="ghost" size="sm" onClick={() => onNavigate('transactions')}>
              View all <ArrowRight size={14} aria-hidden />
            </Button>
          }
          bodyClassName="px-5 pb-2 sm:px-6"
        >
          {recent.length ? (
            <ul className="divide-y divide-subtle">
              {recent.map((t) => (
                <TransactionListItem key={t.id} item={t} onEdit={onEdit} onDelete={remove} />
              ))}
            </ul>
          ) : (
            <EmptyState icon={Receipt} title="Nothing recorded yet" message="Your latest activity will show up here." action={<Button variant="primary" onClick={onAdd}>Add transaction</Button>} />
          )}
        </Card>
        <Card
          className="lg:col-span-2"
          title="Upcoming renewals"
          action={
            <Button variant="ghost" size="sm" onClick={() => onNavigate('subscriptions')}>
              Manage <ArrowRight size={14} aria-hidden />
            </Button>
          }
        >
          <div className="mb-4 rounded-lg border border-subtle bg-canvas px-4 py-3">
            <p className="text-xs font-medium text-ink-2">Monthly burn rate</p>
            <p className="kpi text-xl font-bold text-ink">
              <Money cents={burn} />
              <span className="ml-1 text-sm font-medium text-muted">/ mo</span>
            </p>
          </div>
          {upcoming.length ? (
            <ul className="space-y-3">
              {upcoming.map((s) => (
                <li key={s.id} className="flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-ink">{s.name}</p>
                    <p className="text-xs text-muted">
                      <Money cents={s.amount} /> {s.cycle === 'yearly' ? 'yearly' : 'monthly'}
                    </p>
                  </div>
                  <Badge tone={s.daysUntil <= 3 ? 'warning' : 'neutral'}>{renewalLabel(s.daysUntil)}</Badge>
                </li>
              ))}
            </ul>
          ) : (
            <p className="flex items-center gap-2 text-sm text-ink-2">
              <Radar size={16} aria-hidden /> No active subscriptions.
            </p>
          )}
          {privacy && <p className="sr-only">Amounts are hidden.</p>}
        </Card>
      </div>
    </>
  );
}
