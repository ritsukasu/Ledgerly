import { useEffect, useState } from 'react';
import Modal from '../ui/Modal.jsx';
import Field from '../ui/Field.jsx';
import Input from '../ui/Input.jsx';
import Button from '../ui/Button.jsx';
import Money from '../ui/Money.jsx';
import { useFinance } from '../../context/FinanceContext.jsx';
import { useToast } from '../ui/Toast.jsx';
import { currencies, validateAmount } from '../../utils/money.js';

export default function FundsModal({ goal, mode, onClose }) {
  const { dispatch, currency, money, privacy } = useFinance();
  const { show } = useToast();
  const [amount, setAmount] = useState('');
  const [error, setError] = useState('');
  const open = Boolean(goal);
  const withdrawing = mode === 'withdraw';

  useEffect(() => {
    if (open) {
      setAmount('');
      setError('');
    }
  }, [open, mode]);

  if (!goal) return null;

  const submit = (e) => {
    e.preventDefault();
    const result = validateAmount(amount);
    if (result.error) return setError(result.error);
    if (withdrawing && result.cents > goal.saved) return setError(privacy ? 'That’s more than this goal holds.' : `You can withdraw at most ${money(goal.saved)}.`);
    dispatch({ type: 'goal/adjust', id: goal.id, delta: withdrawing ? -result.cents : result.cents });
    const shown = privacy ? 'funds' : money(result.cents);
    show({ message: `${withdrawing ? 'Withdrew' : 'Added'} ${shown} ${withdrawing ? 'from' : 'to'} ${goal.name}.`, tone: 'success' });
    onClose();
  };

  const symbol = currencies.find((c) => c.code === currency)?.symbol;

  return (
    <Modal
      open={open}
      onClose={onClose}
      size="sm"
      title={withdrawing ? `Withdraw from ${goal.name}` : `Add funds to ${goal.name}`}
      description={
        <>
          Currently saved: <Money cents={goal.saved} /> of <Money cents={goal.target} />
        </>
      }
      footer={
        <>
          <Button onClick={onClose}>Cancel</Button>
          <Button variant={withdrawing ? 'danger' : 'primary'} type="submit" form="funds-form" disabled={withdrawing && goal.saved === 0}>
            {withdrawing ? 'Withdraw' : 'Add funds'}
          </Button>
        </>
      }
    >
      <form id="funds-form" onSubmit={submit} noValidate>
        <Field label={`Amount (${symbol})`} error={error}>
          <Input inputMode="decimal" value={amount} onChange={(e) => setAmount(e.target.value)} placeholder="0.00" autoComplete="off" data-autofocus className="text-lg font-semibold" />
        </Field>
      </form>
    </Modal>
  );
}
