import { useEffect, useRef } from 'react';
import { ShieldCheck, X } from 'lucide-react';
import { navItems } from './navItems.js';
import Logo from './Logo.jsx';

export default function MobileDrawer({ open, view, onNavigate, onClose }) {
  const panelRef = useRef(null);
  const onCloseRef = useRef(onClose);

  useEffect(() => {
    onCloseRef.current = onClose;
  }, [onClose]);

  useEffect(() => {
    if (!open) return undefined;
    const previouslyFocused = document.activeElement;
    const panel = panelRef.current;
    panel?.querySelector('[aria-current="page"]')?.focus();
    const { overflow } = document.body.style;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCloseRef.current();
        return;
      }
      if (event.key !== 'Tab' || !panel) return;
      const items = [...panel.querySelectorAll('a, button')];
      const first = items[0];
      const last = items[items.length - 1];
      if (event.shiftKey && document.activeElement === first) {
        event.preventDefault();
        last.focus();
      } else if (!event.shiftKey && document.activeElement === last) {
        event.preventDefault();
        first.focus();
      }
    };
    const onResize = () => window.matchMedia('(min-width: 768px)').matches && onCloseRef.current();
    document.addEventListener('keydown', onKeyDown);
    window.addEventListener('resize', onResize);
    return () => {
      document.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('resize', onResize);
      document.body.style.overflow = overflow;
      previouslyFocused?.focus?.();
    };
  }, [open]);

  return (
    <div className={`fixed inset-0 z-40 md:hidden ${open ? '' : 'pointer-events-none'}`} inert={!open} aria-hidden={!open}>
      <div
        className={`absolute inset-0 bg-[#111827]/50 transition-opacity duration-200 ease-out ${open ? 'opacity-100' : 'opacity-0'}`}
        onClick={onClose}
        aria-hidden
      />
      <div
        ref={panelRef}
        id="mobile-drawer"
        role="dialog"
        aria-modal="true"
        aria-label="Navigation"
        className={`absolute inset-y-0 left-0 flex w-72 max-w-[85vw] flex-col border-r border-subtle bg-surface shadow-xl shadow-black/10 transition-transform duration-200 ease-out ${
          open ? 'translate-x-0' : '-translate-x-full'
        }`}
      >
        <div className="flex h-16 items-center justify-between border-b border-subtle pr-3 pl-4">
          <Logo />
          <button type="button" onClick={onClose} className="icon-btn" aria-label="Close menu">
            <X size={18} aria-hidden />
          </button>
        </div>
        <nav aria-label="Main" className="flex-1 space-y-1 overflow-y-auto p-3">
          {navItems.map(({ id, label, icon: Icon }) => {
            const current = view === id;
            return (
              <a
                key={id}
                href={`#/${id}`}
                onClick={(e) => {
                  e.preventDefault();
                  onNavigate(id);
                  onClose();
                }}
                aria-current={current ? 'page' : undefined}
                className={`flex h-11 items-center gap-3 rounded-lg px-3 text-sm font-semibold transition-colors ${
                  current ? 'bg-accent-soft text-accent' : 'text-ink-2 hover:bg-elevated hover:text-ink'
                }`}
              >
                <Icon size={18} aria-hidden className="shrink-0" />
                {label}
              </a>
            );
          })}
        </nav>
        <div className="m-3 mb-[calc(12px+env(safe-area-inset-bottom))] rounded-xl border border-subtle bg-canvas p-4">
          <div className="flex items-center gap-2 text-sm font-semibold text-ink">
            <ShieldCheck size={16} className="text-accent" aria-hidden />
            Private by design
          </div>
          <p className="mt-1 text-xs leading-5 text-ink-2">Your data never leaves this browser. No accounts, no tracking.</p>
        </div>
      </div>
    </div>
  );
}
