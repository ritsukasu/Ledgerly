import { useMemo, useState } from 'react';
import { CalendarClock, Flame, Pause, Pencil, Plus, Radar, Trash2 } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.jsx';
import { useToast } from '../ui/Toast.jsx';
import SubscriptionModal from './SubscriptionModal.jsx';
import PageHeader from '../ui/PageHeader.jsx';
import Button, { IconButton } from '../ui/Button.jsx';
import Badge from '../ui/Badge.jsx';
import Money from '../ui/Money.jsx';
import Switch from '../ui/Switch.jsx';
import EmptyState from '../ui/EmptyState.jsx';
import ConfirmDialog from '../ui/ConfirmDialog.jsx';
import { formatDate, renewalLabel } from '../../utils/date.js';
import { monthlyBurn, monthlyCost, withRenewal, yearlyBurn } from '../../utils/finance.js';

function Stat({ label, children, hint }) {
  return (
    <div className="card p-5">
      <p className="text-sm font-medium text-ink-2">{label}</p>
      <div className="kpi mt-2 text-2xl font-bold text-ink">{children}</div>
      {hint && <p className="mt-1 text-xs text-muted">{hint}</p>}
    </div>
  );
}

export default function Subscriptions() {
  const { state, dispatch } = useFinance();
  const { show } = useToast();
  const [modal, setModal] = useState({ open: false, item: null });
  const [pendingDelete, setPendingDelete] = useState(null);
  const { subscriptions } = state;

  const list = useMemo(
    () =>
      subscriptions
        .map((s) => withRenewal(s))
        .sort((a, b) => Number(b.active) - Number(a.active) || a.daysUntil - b.daysUntil || a.name.localeCompare(b.name)),
    [subscriptions],
  );
  const activeCount = subscriptions.filter((s) => s.active).length;
  const burn = monthlyBurn(subscriptions);
  const pausedSavings = Math.round(subscriptions.filter((s) => !s.active).reduce((sum, s) => sum + monthlyCost(s), 0));

  const confirmDelete = () => {
    dispatch({ type: 'subscription/delete', id: pendingDelete.id });
    show({ message: `Removed ${pendingDelete.name}.` });
    setPendingDelete(null);
  };

  return (
    <>
      <PageHeader
        title="Subscription Radar"
        description="Every recurring bill in one place, normalized to a monthly burn."
        actions={
          <Button variant="primary" icon={Plus} onClick={() => setModal({ open: true, item: null })}>
            Add subscription
          </Button>
        }
      />

      <div className="mb-4 grid grid-cols-1 gap-4 sm:grid-cols-3">
        <Stat label="Monthly burn rate" hint="Yearly plans divided by 12">
          <Money cents={burn} />
        </Stat>
        <Stat label="Yearly cost" hint="All active subscriptions">
          <Money cents={yearlyBurn(subscriptions)} />
        </Stat>
        <Stat label="Active subscriptions" hint={pausedSavings > 0 ? <>Paused plans save <Money cents={pausedSavings} /> / mo</> : 'Nothing paused'}>
          <span className="num">
            {activeCount}
            <span className="text-base font-medium text-muted"> / {subscriptions.length}</span>
          </span>
        </Stat>
      </div>

      {list.length === 0 ? (
        <div className="card">
          <EmptyState
            icon={Radar}
            title="No subscriptions tracked"
            message="Add streaming, software and membership bills to see your true monthly burn."
            action={
              <Button variant="primary" icon={Plus} onClick={() => setModal({ open: true, item: null })}>
                Add subscription
              </Button>
            }
          />
        </div>
      ) : (
        <ul className="grid grid-cols-1 gap-3 md:grid-cols-2">
          {list.map((s) => (
            <li key={s.id} className={`card flex flex-col p-5 transition-opacity ${s.active ? '' : 'bg-canvas'}`}>
              <div className="flex items-start justify-between gap-3">
                <div className="flex min-w-0 items-center gap-3">
                  <span
                    className={`flex size-10 shrink-0 items-center justify-center rounded-xl text-sm font-bold ${
                      s.active ? 'bg-accent-soft text-accent' : 'bg-elevated text-ink-2'
                    }`}
                    aria-hidden
                  >
                    {s.name.slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <h3 className="truncate text-[15px] font-semibold text-ink">{s.name}</h3>
                    <p className="text-xs text-muted">
                      {s.category} · {s.cycle === 'yearly' ? 'Yearly' : 'Monthly'}
                    </p>
                  </div>
                </div>
                <Switch checked={s.active} onChange={() => dispatch({ type: 'subscription/toggle', id: s.id })} label={`${s.name} active`} />
              </div>

              <div className="mt-4 flex items-end justify-between gap-3">
                <div>
                  <p className="kpi text-xl font-bold text-ink">
                    <Money cents={s.amount} />
                    <span className="ml-1 text-sm font-medium text-muted">/ {s.cycle === 'yearly' ? 'yr' : 'mo'}</span>
                  </p>
                  <p className="mt-0.5 min-h-4 text-xs text-muted">
                    {s.cycle === 'yearly' && (
                      <>
                        ≈ <Money cents={Math.round(monthlyCost(s))} /> per month
                      </>
                    )}
                  </p>
                </div>
                {s.active ? (
                  <Badge tone={s.daysUntil <= 3 ? 'warning' : 'accent'} icon={CalendarClock}>
                    {renewalLabel(s.daysUntil)}
                  </Badge>
                ) : (
                  <Badge icon={Pause}>Paused</Badge>
                )}
              </div>

              <div className="mt-4 flex items-center justify-between border-t border-subtle pt-3">
                <p className="num text-xs text-ink-2">
                  {s.active ? (
                    <>
                      {s.daysUntil <= 3 && <Flame size={12} aria-hidden className="mr-1 inline text-warning" />}
                      Next charge {formatDate(s.nextRenewal)}
                    </>
                  ) : (
                    'Not counted in burn rate'
                  )}
                </p>
                <div className="-mr-2 flex gap-0.5">
                  <IconButton icon={Pencil} label={`Edit ${s.name}`} onClick={() => setModal({ open: true, item: s })} />
                  <IconButton icon={Trash2} label={`Delete ${s.name}`} onClick={() => setPendingDelete(s)} className="hover:text-expense" />
                </div>
              </div>
            </li>
          ))}
        </ul>
      )}

      <SubscriptionModal open={modal.open} item={modal.item} onClose={() => setModal({ open: false, item: null })} />
      <ConfirmDialog
        open={Boolean(pendingDelete)}
        title="Delete subscription?"
        message={pendingDelete ? `“${pendingDelete.name}” will be removed from your radar. This can’t be undone.` : ''}
        confirmLabel="Delete"
        onConfirm={confirmDelete}
        onCancel={() => setPendingDelete(null)}
      />
    </>
  );
}
