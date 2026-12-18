import { Eye, EyeOff, Menu, Plus } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.jsx';
import Logo from './Logo.jsx';

export default function Header({ title, onAdd, onMenu, menuOpen }) {
  const { privacy, dispatch } = useFinance();
  return (
    <header className="sticky top-0 z-20 border-b border-subtle bg-canvas/90 backdrop-blur">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-1 md:hidden">
          <button
            type="button"
            onClick={onMenu}
            className="icon-btn -ml-2"
            aria-label="Open menu"
            aria-expanded={menuOpen}
            aria-controls="mobile-drawer"
          >
            <Menu size={20} aria-hidden />
          </button>
          <Logo />
        </div>
        <p className="hidden text-sm font-semibold text-ink-2 md:block">{title}</p>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => dispatch({ type: 'settings/update', patch: { privacy: !privacy } })}
            className={`btn btn-sm ${privacy ? 'btn-primary' : 'btn-secondary'}`}
            aria-pressed={privacy}
            aria-label={privacy ? 'Show amounts' : 'Hide amounts'}
            title={privacy ? 'Show amounts' : 'Blur amounts for public screens'}
          >
            {privacy ? <EyeOff size={16} aria-hidden /> : <Eye size={16} aria-hidden />}
            <span className="hidden sm:inline">{privacy ? 'Privacy on' : 'Privacy'}</span>
          </button>
          <button type="button" onClick={onAdd} className="btn btn-primary btn-sm" aria-label="Add transaction">
            <Plus size={16} aria-hidden />
            <span className="hidden sm:inline">Add transaction</span>
          </button>
        </div>
      </div>
    </header>
  );
}
