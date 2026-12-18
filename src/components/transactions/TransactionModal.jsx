import { useEffect, useState } from 'react';
import Modal from '../ui/Modal.jsx';
import Field from '../ui/Field.jsx';
import Input, { Select } from '../ui/Input.jsx';
import Button from '../ui/Button.jsx';
import Segmented from '../ui/Segmented.jsx';
import { useFinance } from '../../context/FinanceContext.jsx';
import { useToast } from '../ui/Toast.jsx';
import { categoriesFor, paymentMethods } from '../../data/categories.js';
import { centsToInput, currencies, validateAmount } from '../../utils/money.js';
import { isValidISODate, todayISO } from '../../utils/date.js';
import { createId } from '../../utils/id.js';

const blank = () => ({ type: 'expense', amount: '', category: 'Food & Dining', date: todayISO(), method: 'E-Wallet', note: '' });

export default function TransactionModal({ open, item, onClose }) {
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
  const setType = (type) =>
    setForm((f) => ({ ...f, type, category: categoriesFor(type).includes(f.category) ? f.category : categoriesFor(type)[0] }));

  const submit = (e) => {
    e.preventDefault();
    const amount = validateAmount(form.amount);
    const next = {};
    if (amount.error) next.amount = amount.error;
    if (!isValidISODate(form.date)) next.date = 'Pick a valid date.';
    if (form.note.length > 200) next.note = 'Keep notes under 200 characters.';
    setErrors(next);
    if (Object.keys(next).length) return;

    const record = {
      id: item?.id ?? createId('txn'),
      type: form.type,
      amount: amount.cents,
      category: form.category,
      date: form.date,
      method: form.method,
      note: form.note.trim(),
      createdAt: item?.createdAt ?? Date.now(),
    };
    dispatch({ type: item ? 'transaction/update' : 'transaction/add', item: record });
    show({ message: item ? 'Transaction updated.' : 'Transaction added.', tone: 'success' });
    onClose();
  };

  const symbol = currencies.find((c) => c.code === currency)?.symbol;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={item ? 'Edit transaction' : 'Add transaction'}
      description={item ? 'Update the details below.' : 'Record income or an expense in a few seconds.'}
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant="primary" type="submit" form="transaction-form">
            {item ? 'Save changes' : 'Add transaction'}
          </Button>
        </>
      }
    >
      <form id="transaction-form" onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-2">
        <div className="sm:col-span-2">
          <Segmented
            label="Transaction type"
            value={form.type}
            onChange={setType}
            options={[
              { value: 'expense', label: 'Expense' },
              { value: 'income', label: 'Income' },
            ]}
          />
        </div>
        <Field label={`Amount (${symbol})`} error={errors.amount} className="sm:col-span-2">
          <Input inputMode="decimal" placeholder="0.00" value={form.amount} onChange={set('amount')} autoComplete="off" data-autofocus className="text-lg font-semibold" />
        </Field>
        <Field label="Category">
          <Select value={form.category} onChange={set('category')}>
            {categoriesFor(form.type).map((c) => (
              <option key={c}>{c}</option>
            ))}
          </Select>
        </Field>
        <Field label="Date" error={errors.date}>
          <Input type="date" value={form.date} onChange={set('date')} className="num" />
        </Field>
        <Field label="Payment method" className="sm:col-span-2">
          <Select value={form.method} onChange={set('method')}>
            {paymentMethods.map((m) => (
              <option key={m}>{m}</option>
            ))}
          </Select>
        </Field>
        <Field label="Note" error={errors.note} hint="Optional" className="sm:col-span-2">
          <Input value={form.note} onChange={set('note')} maxLength={200} placeholder="e.g. Weekly groceries" />
        </Field>
      </form>
    </Modal>
  );
}
