import { useMemo, useState } from 'react';
import { CalendarDays, Minus, Pencil, PiggyBank, Plus, Target, Trash2, Trophy } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.jsx';
import { useToast } from '../ui/Toast.jsx';
import GoalModal from './GoalModal.jsx';
import FundsModal from './FundsModal.jsx';
import PageHeader from '../ui/PageHeader.jsx';
import Button, { IconButton } from '../ui/Button.jsx';
import Badge from '../ui/Badge.jsx';
import Money from '../ui/Money.jsx';
import ProgressBar from '../ui/ProgressBar.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import ConfirmDialog from '../ui/ConfirmDialog.jsx';
import { formatDate, relativeDeadline } from '../../utils/date.js';
import { formatPercent } from '../../utils/money.js';
import { goalProgress, sumBy } from '../../utils/finance.js';

export default function Goals() {
  const { state, dispatch } = useFinance();
  const { show } = useToast();
  const [modal, setModal] = useState({ open: false, item: null });
  const [funds, setFunds] = useState({ goal: null, mode: 'add' });
  const [pendingDelete, setPendingDelete] = useState(null);
  const { goals } = state;

  const overall = useMemo(() => {
    const saved = sumBy(goals, (g) => Math.min(g.saved, g.target));
    const target = sumBy(goals, (g) => g.target);
    return { saved, target, pct: target > 0 ? (saved / target) * 100 : 0 };
  }, [goals]);

  const confirmDelete = () => {
    dispatch({ type: 'goal/delete', id: pendingDelete.id });
    show({ message: `Deleted goal “${pendingDelete.name}”.` });
    setPendingDelete(null);
  };

  return (
    <>
      <PageHeader
        title="Savings Goals"
        description="Give your savings a purpose and watch them grow."
        actions={
          <Button variant="primary" icon={Plus} onClick={() => setModal({ open: true, item: null })}>
            New goal
          </Button>
        }
      />

      {goals.length > 0 && (
        <div className="card mb-4 flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:gap-8 sm:p-6">
          <div className="shrink-0">
            <p className="text-sm font-medium text-ink-2">Saved across all goals</p>
            <p className="kpi mt-1 text-2xl font-bold text-ink">
              <Money cents={overall.saved} />
              <span className="text-base font-medium text-muted">
                {' '}
                of <Money cents={overall.target} />
              </span>
            </p>
          </div>
          <div className="min-w-0 flex-1">
            <div className="mb-2 flex justify-between text-xs font-medium text-ink-2">
              <span>Overall progress</span>
              <span className="num">{formatPercent(overall.pct)}</span>
            </div>
            <ProgressBar value={overall.pct} color="var(--accent)" label="Overall savings progress" />
          </div>
        </div>
      )}

      {goals.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={PiggyBank}
            title="No savings goals yet"
            message="Create a goal like an emergency fund or a new laptop and track every contribution."
            action={
              <Button variant="primary" icon={Plus} onClick={() => setModal({ open: true, item: null })}>
                Create a goal
              </Button>
            }
          />
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-3">
          {goals.map((g) => {
            const { pct, remaining, complete } = goalProgress(g);
            const deadline = relativeDeadline(g.targetDate);
            const monthsLeft = Math.max(1, Math.ceil(deadline.days / 30.44));
            const perMonth = Math.ceil(remaining / monthsLeft);
            return (
              <li key={g.id} className="card flex flex-col p-5">
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-center gap-3">
                    <span className="flex size-10 shrink-0 items-center justify-center rounded-xl" style={{ background: `${g.color}14`, color: g.color }}>
                      {complete ? <Trophy size={18} aria-hidden /> : <Target size={18} aria-hidden />}
                    </span>
                    <div className="min-w-0">
                      <h3 className="truncate text-[15px] font-semibold text-ink">{g.name}</h3>
                      <p className="num flex items-center gap-1 text-xs text-muted">
                        <CalendarDays size={12} aria-hidden /> {formatDate(g.targetDate)}
                      </p>
                    </div>
                  </div>
                  <div className="-mt-1 -mr-2 flex">
                    <IconButton icon={Pencil} label={`Edit ${g.name}`} onClick={() => setModal({ open: true, item: g })} />
                    <IconButton icon={Trash2} label={`Delete ${g.name}`} onClick={() => setPendingDelete(g)} className="hover:text-expense" />
                  </div>
                </div>

                <div className="mt-5 flex items-end justify-between gap-2">
                  <p className="kpi text-2xl font-bold text-ink">
                    <Money cents={g.saved} />
                  </p>
                  <p className="num pb-1 text-sm font-semibold" style={{ color: g.color }}>
                    {formatPercent(pct, 0)}
                  </p>
                </div>
                <p className="mb-3 text-xs text-muted">
                  of <Money cents={g.target} /> target
                </p>
                <ProgressBar value={pct} color={g.color} label={`${g.name} progress`} />

                <div className="mt-3 flex min-h-6 flex-wrap items-center justify-between gap-2 text-xs text-ink-2">
                  {complete ? (
                    <Badge tone="income" icon={Trophy}>
                      Goal reached
                    </Badge>
                  ) : (
                    <>
                      <span>
                        <Money cents={remaining} className="font-semibold text-ink" /> to go
                      </span>
                      <Badge tone={deadline.overdue ? 'expense' : deadline.days < 30 ? 'warning' : 'neutral'}>{deadline.text}</Badge>
                    </>
                  )}
                </div>
                {!complete && !deadline.overdue && (
                  <p className="mt-2 text-xs text-muted">
                    Save <Money cents={perMonth} className="font-semibold text-ink-2" /> / month to stay on track
                  </p>
                )}

                <div className="mt-auto grid grid-cols-2 gap-2 pt-5">
                  <Button size="sm" variant="primary" icon={Plus} onClick={() => setFunds({ goal: g, mode: 'add' })}>
                    Add funds
                  </Button>
                  <Button size="sm" icon={Minus} onClick={() => setFunds({ goal: g, mode: 'withdraw' })} disabled={g.saved === 0}>
                    Withdraw
                  </Button>
                </div>
              </li>
            );
          })}
        </ul>
      )}

      <GoalModal open={modal.open} item={modal.item} onClose={() => setModal({ open: false, item: null })} />
      <FundsModal goal={funds.goal} mode={funds.mode} onClose={() => setFunds({ goal: null, mode: 'add' })} />
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete savings goal?"
        message={pendingDelete ? `“${pendingDelete.name}” and its progress will be removed. This can’t be undone.` : ''}
        confirmLabel="Delete goal"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
