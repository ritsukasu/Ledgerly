import { useEffect, useState } from 'react';
import { Check } from 'lucide-react';
import Modal from '../ui/Modal.jsx';
import Field from '../ui/Field.jsx';
import Input from '../ui/Input.jsx';
import Button from '../ui/Button.jsx';
import { useFinance } from '../../context/FinanceContext.jsx';
import { useToast } from '../ui/Toast.jsx';
import { goalColors } from '../../data/categories.js';
import { centsToInput, currencies, parseAmount, validateAmount } from '../../utils/money.js';
import { isValidISODate, toISODate } from '../../utils/date.js';
import { createId } from '../../utils/id.js';

const inSixMonths = () => {
  const d = new Date();
  d.setMonth(d.getMonth() + 6);
  return toISODate(d);
};
const blank = () => ({ name: '', target: '', saved: '', targetDate: inSixMonths(), color: goalColors[0] });

export default function GoalModal({ open, item, onClose }) {
  const { dispatch, currency } = useFinance();
  const { show } = useToast();
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setForm(item ? { ...item, target: centsToInput(item.target), saved: centsToInput(item.saved) } : blank());
  }, [open, item]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const target = validateAmount(form.target);
    const savedRaw = String(form.saved).trim();
    const saved = savedRaw === '' ? 0 : parseAmount(savedRaw);
    const next = {};
    if (!form.name.trim()) next.name = 'Name your goal.';
    if (target.error) next.target = target.error;
    if (Number.isNaN(saved)) next.saved = 'Enter a valid number.';
    else if (saved < 0) next.saved = 'Saved amount can’t be negative.';
    if (!isValidISODate(form.targetDate)) next.targetDate = 'Pick a valid date.';
    setErrors(next);
    if (Object.keys(next).length) return;
    const record = {
      id: item?.id ?? createId('goal'),
      name: form.name.trim().slice(0, 60),
      target: target.cents,
      saved,
      targetDate: form.targetDate,
      color: form.color,
    };
    dispatch({ type: item ? 'goal/update' : 'goal/add', item: record });
    show({ message: item ? 'Goal updated.' : `Goal “${record.name}” created.`, tone: 'success' });
    onClose();
  };

  const symbol = currencies.find((c) => c.code === currency)?.symbol;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={item ? 'Edit goal' : 'New savings goal'}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" form="goal-form">
            {item ? 'Save changes' : 'Create goal'}
          </Button>
        </>
      }
    >
      <form id="goal-form" onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
        <Field label="Goal name" error={errors.name} className="sm:col-span-2">
          <Input value={form.name} onChange={set('name')} maxLength={60} placeholder="e.g. Emergency Fund" data-autofocus />
        </Field>
        <Field label={`Target (${symbol})`} error={errors.target}>
          <Input inputMode="decimal" value={form.target} onChange={set('target')} placeholder="0.00" autoComplete="off" />
        </Field>
        <Field label={`Already saved (${symbol})`} error={errors.saved} hint="Optional">
          <Input inputMode="decimal" value={form.saved} onChange={set('saved')} placeholder="0.00" autoComplete="off" />
        </Field>
        <Field label="Target date" error={errors.targetDate}>
          <Input type="date" value={form.targetDate} onChange={set('targetDate')} className="num" />
        </Field>
        <fieldset>
          <legend className="label">Color</legend>
          <div className="flex h-10 items-center gap-2">
            {goalColors.map((c) => (
              <button
                key={c}
                type="button"
                onClick={() => setForm((f) => ({ ...f, color: c }))}
                aria-label={`Color ${c}`}
                aria-pressed={form.color === c}
                className="flex size-7 items-center justify-center rounded-full ring-offset-2 transition-shadow hover:ring-2 hover:ring-subtle"
                style={{ background: c }}
              >
                {form.color === c && <Check size={14} className="text-white" aria-hidden />}
              </button>
            ))}
          </div>
        </fieldset>
      </form>
    </Modal>
  );
}
