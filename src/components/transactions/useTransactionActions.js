import { useCallback } from 'react';
import { useFinance } from '../../context/FinanceContext.jsx';
import { useToast } from '../ui/Toast.jsx';

export function useTransactionActions() {
  const { state, dispatch } = useFinance();
  const { show } = useToast();

  const remove = useCallback(
    (item) => {
      const index = state.transactions.findIndex((t) => t.id === item.id);
      dispatch({ type: 'transaction/delete', id: item.id });
      show({
        message: `Deleted “${item.note || item.category}”.`,
        actionLabel: 'Undo',
        onAction: () => dispatch({ type: 'transaction/restore', item, index }),
      });
    },
    [state.transactions, dispatch, show],
  );

  return { remove };
}
