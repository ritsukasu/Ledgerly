import { useCallback, useEffect, useState } from 'react';
import { AlertTriangle, X } from 'lucide-react';
import { useFinance } from './context/FinanceContext.jsx';
import Sidebar from './components/layout/Sidebar.jsx';
import MobileDrawer from './components/layout/MobileDrawer.jsx';
import Header from './components/layout/Header.jsx';
import { navItems } from './components/layout/navItems.js';
import Dashboard from './components/dashboard/Dashboard.jsx';
import Transactions from './components/transactions/Transactions.jsx';
import TransactionModal from './components/transactions/TransactionModal.jsx';
import Subscriptions from './components/subscriptions/Subscriptions.jsx';
import Goals from './components/goals/Goals.jsx';
import Settings from './components/settings/Settings.jsx';

const viewIds = navItems.map((n) => n.id);
const readHash = () => {
  const id = window.location.hash.replace(/^#\/?/, '');
  return viewIds.includes(id) ? id : 'overview';
};

export default function App() {
  const { state, dispatch, notice, dismissNotice } = useFinance();
  const [view, setView] = useState(readHash);
  const [txnModal, setTxnModal] = useState({ open: false, item: null });
  const [menuOpen, setMenuOpen] = useState(false);
  const collapsed = state.settings.sidebarCollapsed;

  useEffect(() => {
    const onHash = () => setView(readHash());
    window.addEventListener('hashchange', onHash);
    return () => window.removeEventListener('hashchange', onHash);
  }, []);

  useEffect(() => {
    const label = navItems.find((n) => n.id === view)?.label;
    document.title = view === 'overview' ? 'Ledgerly' : `${label} · Ledgerly`;
  }, [view]);

  const navigate = useCallback((id) => {
    if (window.location.hash !== `#/${id}`) window.location.hash = `/${id}`;
    setView(id);
    window.scrollTo({ top: 0 });
    document.getElementById('main')?.focus({ preventScroll: true });
  }, []);

  const openAdd = useCallback(() => setTxnModal({ open: true, item: null }), []);
  const openEdit = useCallback((item) => setTxnModal({ open: true, item }), []);

  const pages = {
    overview: <Dashboard onAdd={openAdd} onEdit={openEdit} onNavigate={navigate} />,
    transactions: <Transactions onAdd={openAdd} onEdit={openEdit} />,
    subscriptions: <Subscriptions />,
    goals: <Goals />,
    settings: <Settings />,
  };

  return (
    <div className="min-h-dvh">
      <a
        href="#main"
        onClick={(e) => {
          e.preventDefault();
          document.getElementById('main')?.focus();
        }}
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[70] focus:rounded-lg focus:bg-surface focus:px-4 focus:py-2 focus:text-sm focus:font-semibold focus:shadow-lg"
      >
        Skip to content
      </a>
      <Sidebar
        view={view}
        onNavigate={navigate}
        collapsed={collapsed}
        onToggleCollapse={() => dispatch({ type: 'settings/update', patch: { sidebarCollapsed: !collapsed } })}
      />
      <div className={`transition-[padding] duration-200 md:pl-[72px] ${collapsed ? '' : 'lg:pl-60'}`}>
        <Header title={navItems.find((n) => n.id === view)?.label} onAdd={openAdd} onMenu={() => setMenuOpen(true)} menuOpen={menuOpen} />
        {notice && (
          <div role="alert" className="mx-auto mt-4 max-w-6xl px-4 sm:px-6 lg:px-8">
            <div className="flex items-start gap-3 rounded-xl border border-[#FDE68A] bg-warning-soft px-4 py-3 text-sm text-[#92400E]">
              <AlertTriangle size={16} className="mt-0.5 shrink-0" aria-hidden />
              <p className="flex-1">{notice}</p>
              <button type="button" onClick={dismissNotice} className="-m-1 rounded p-1 hover:bg-black/5" aria-label="Dismiss message">
                <X size={16} aria-hidden />
              </button>
            </div>
          </div>
        )}
        <main id="main" tabIndex={-1} className="mx-auto max-w-6xl px-4 pt-6 pb-12 outline-none sm:px-6 lg:px-8 lg:pt-8">
          <div key={view} className="animate-slide-up">
            {pages[view]}
          </div>
        </main>
      </div>
      <MobileDrawer open={menuOpen} view={view} onNavigate={navigate} onClose={() => setMenuOpen(false)} />
      <TransactionModal open={txnModal.open} item={txnModal.item} onClose={() => setTxnModal({ open: false, item: null })} />
    </div>
  );
}
