import { PanelLeftClose, PanelLeftOpen, ShieldCheck } from 'lucide-react';
import { navItems } from './navItems.js';
import Logo from './Logo.jsx';

export default function Sidebar({ view, onNavigate, collapsed, onToggleCollapse }) {
  return (
    <aside
      className={`fixed inset-y-0 left-0 z-30 hidden w-[72px] flex-col border-r border-subtle bg-surface transition-[width] duration-200 md:flex ${
        collapsed ? '' : 'lg:w-60'
      }`}
    >
      <div className={`flex h-16 items-center justify-center border-b border-subtle ${collapsed ? '' : 'lg:justify-between lg:px-5'}`}>
        <span className={collapsed ? '' : 'lg:hidden'}>
          <Logo showText={false} />
        </span>
        {!collapsed && (
          <span className="hidden lg:block">
            <Logo />
          </span>
        )}
        {!collapsed && (
          <button type="button" onClick={onToggleCollapse} className="icon-btn hidden lg:inline-flex" aria-label="Collapse sidebar" aria-expanded>
            <PanelLeftClose size={18} aria-hidden />
          </button>
        )}
      </div>
      <nav aria-label="Main" className="flex-1 space-y-1 p-3">
        {navItems.map(({ id, label, icon: Icon }) => {
          const current = view === id;
          return (
            <a
              key={id}
              href={`#/${id}`}
              onClick={(e) => {
                e.preventDefault();
                onNavigate(id);
              }}
              aria-current={current ? 'page' : undefined}
              title={label}
              className={`flex h-10 items-center justify-center gap-3 rounded-lg text-sm font-semibold transition-colors ${collapsed ? '' : 'lg:justify-start lg:px-3'} ${
                current ? 'bg-accent-soft text-accent' : 'text-ink-2 hover:bg-elevated hover:text-ink'
              }`}
            >
              <Icon size={18} aria-hidden className="shrink-0" />
              <span className={collapsed ? 'sr-only' : 'sr-only lg:not-sr-only'}>{label}</span>
            </a>
          );
        })}
      </nav>
      {collapsed && (
        <div className="hidden justify-center p-3 lg:flex">
          <button type="button" onClick={onToggleCollapse} className="icon-btn" aria-label="Expand sidebar" aria-expanded={false}>
            <PanelLeftOpen size={18} aria-hidden />
          </button>
        </div>
      )}
      {!collapsed && (
        <div className="m-3 hidden rounded-xl lg:block border border-subtle bg-canvas p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <ShieldCheck size={16} className="text-accent" aria-hidden />
            Private by design
          </div>
          <p className="mt-1 text-xs leading-5 text-ink-2">Your data never leaves this browser. No accounts, no tracking.</p>
        </div>
      )}
    </aside>
  );
}
