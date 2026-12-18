const upsert = (list, item) => list.map((x) => (x.id === item.id ? item : x));
const remove = (list, id) => list.filter((x) => x.id !== id);

export function financeReducer(state, action) {
  switch (action.type) {
    case 'transaction/add':
      return { ...state, transactions: [action.item, ...state.transactions] };
    case 'transaction/update':
      return { ...state, transactions: upsert(state.transactions, action.item) };
    case 'transaction/delete':
      return { ...state, transactions: remove(state.transactions, action.id) };
    case 'transaction/restore': {
      if (state.transactions.some((t) => t.id === action.item.id)) return state;
      const next = [...state.transactions];
      next.splice(Math.min(action.index ?? 0, next.length), 0, action.item);
      return { ...state, transactions: next };
    }
    case 'subscription/add':
      return { ...state, subscriptions: [...state.subscriptions, action.item] };
    case 'subscription/update':
      return { ...state, subscriptions: upsert(state.subscriptions, action.item) };
    case 'subscription/delete':
      return { ...state, subscriptions: remove(state.subscriptions, action.id) };
    case 'subscription/toggle':
      return {
        ...state,
        subscriptions: state.subscriptions.map((s) => (s.id === action.id ? { ...s, active: !s.active } : s)),
      };
    case 'goal/add':
      return { ...state, goals: [...state.goals, action.item] };
    case 'goal/update':
      return { ...state, goals: upsert(state.goals, action.item) };
    case 'goal/delete':
      return { ...state, goals: remove(state.goals, action.id) };
    case 'goal/adjust':
      return {
        ...state,
        goals: state.goals.map((g) => (g.id === action.id ? { ...g, saved: Math.max(0, g.saved + action.delta) } : g)),
      };
    case 'settings/update':
      return { ...state, settings: { ...state.settings, ...action.patch } };
    case 'data/replace':
      return action.state;
    default:
      return state;
  }
}
