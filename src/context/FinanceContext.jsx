import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { financeReducer } from './financeReducer.js';
import { loadState, saveState, storageKey } from '../utils/storage.js';
import { formatMoney } from '../utils/money.js';

const FinanceContext = createContext(null);

export function FinanceProvider({ children }) {
  const initial = useRef(null);
  if (!initial.current) initial.current = loadState();
  const [state, dispatch] = useReducer(financeReducer, initial.current.state);
  const [notice, setNotice] = useState(initial.current.notice);
  const [saveFailed, setSaveFailed] = useState(false);

  useEffect(() => {
    setSaveFailed(!saveState(state));
  }, [state]);

  useEffect(() => {
    const onStorage = (event) => {
      if (event.key !== storageKey || !event.newValue) return;
      const next = loadState();
      dispatch({ type: 'data/replace', state: next.state });
    };
    window.addEventListener('storage', onStorage);
    return () => window.removeEventListener('storage', onStorage);
  }, []);

  const { currency, privacy } = state.settings;
  const money = useCallback((cents, opts) => formatMoney(cents, currency, opts), [currency]);

  const value = useMemo(
    () => ({ state, dispatch, currency, privacy, money, notice, dismissNotice: () => setNotice(null), saveFailed }),
    [state, currency, privacy, money, notice, saveFailed],
  );

  return <FinanceContext.Provider value={value}>{children}</FinanceContext.Provider>;
}

export function useFinance() {
  const ctx = useContext(FinanceContext);
  if (!ctx) throw new Error('useFinance must be used inside FinanceProvider');
  return ctx;
}
