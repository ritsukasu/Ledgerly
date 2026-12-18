import { useEffect, useState } from 'react';
import Modal from '../ui/Modal.jsx';
import Field from '../ui/Field.jsx';
import Input, { Select } from '../ui/Input.jsx';
import Button from '../ui/Button.jsx';
import Segmented from '../ui/Segmented.jsx';
import { useFinance } from '../../context/FinanceContext.jsx';
import { useToast } from '../ui/Toast.jsx';
import { subscriptionCategories } from '../../data/categories.js';
import { centsToInput, currencies, validateAmount } from '../../utils/money.js';
import { isValidISODate, todayISO } from '../../utils/date.js';
import { createId } from '../../utils/id.js';

const blank = () => ({ name: '', amount: '', cycle: 'monthly', category: 'Entertainment', startDate: todayISO(), active: true });

export default function SubscriptionModal({ open, item, onClose }) {
  const { dispatch, currency } = useFinance();
  const { show } = useToast();
  const [form, setForm] = useState(blank);
  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (!open) return;
    setErrors({});
    setForm(item ? { ...item, amount: centsToInput(item.amount) } : blank());
  }, [open, item]);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const submit = (e) => {
    e.preventDefault();
    const amount = validateAmount(form.amount);
    const next = {};
    if (!form.name.trim()) next.name = 'Give this subscription a name.';
    if (amount.error) next.amount = amount.error;
    if (!isValidISODate(form.startDate)) next.startDate = 'Pick a valid date.';
    setErrors(next);
    if (Object.keys(next).length) return;
    const record = {
      id: item?.id ?? createId('sub'),
      name: form.name.trim().slice(0, 60),
      amount: amount.cents,
      cycle: form.cycle,
      category: form.category,
      startDate: form.startDate,
      active: form.active,
    };
    dispatch({ type: item ? 'subscription/update' : 'subscription/add', item: record });
    show({ message: item ? 'Subscription updated.' : `Tracking ${record.name}.`, tone: 'success' });
    onClose();
  };

  const symbol = currencies.find((c) => c.code === currency)?.symbol;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={item ? 'Edit subscription' : 'Add subscription'}
      description="Renewal dates roll forward automatically from the billing date."
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" form="subscription-form">
            {item ? 'Save changes' : 'Add subscription'}
          </Button>
        </>
      }
    >
      <form id="subscription-form" onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
        <Field label="Name" error={errors.name} className="sm:col-span-2">
          <Input value={form.name} onChange={set('name')} maxLength={60} placeholder="e.g. Spotify Premium" data-autofocus />
        </Field>
        <Field label={`Amount (${symbol})`} error={errors.amount}>
          <Input inputMode="decimal" value={form.amount} onChange={set('amount')} placeholder="0.00" autoComplete="off" />
        </Field>
        <div>
          <span className="label">Billing cycle</span>
          <Segmented
            label="Billing cycle"
            value={form.cycle}
            onChange={(cycle) => setForm((f) => ({ ...f, cycle }))}
            options={[
              { value: 'monthly', label: 'Monthly' },
              { value: 'yearly', label: 'Yearly' },
            ]}
          />
        </div>
        <Field label="Category">
          <Select value={form.category} onChange={set('category')}>
            {subscriptionCategories.map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </Field>
        <Field label="Billing date" error={errors.startDate} hint="Any past or upcoming charge date">
          <Input type="date" value={form.startDate} onChange={set('startDate')} className="num" />
        </Field>
      </form>
    </Modal>
  );
}
