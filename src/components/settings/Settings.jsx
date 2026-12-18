import { useRef, useState } from 'react';
import { Download, Eraser, EyeOff, FileJson, FileSpreadsheet, HardDrive, RotateCcw, Upload } from 'lucide-react';
import { useFinance } from '../../context/FinanceContext.jsx';
import { useToast } from '../ui/Toast.jsx';
import PageHeader from '../ui/PageHeader.jsx';
import Card from '../ui/Card.jsx';
import Button from '../ui/Button.jsx';
import Switch from '../ui/Switch.jsx';
import ConfirmDialog from '../ui/ConfirmDialog.jsx';
import { currencies } from '../../utils/money.js';
import { downloadFile, transactionsToCsv } from '../../utils/csv.js';
import { toBackup, validateBackup } from '../../utils/schema.js';
import { createDemoState } from '../../utils/storage.js';
import { todayISO } from '../../utils/date.js';

const maxImportBytes = 5 * 1024 * 1024;

function Row({ icon: Icon, title, description, children }) {
  return (
    <div className="flex flex-col gap-3 py-4 first:pt-0 last:pb-0 sm:flex-row sm:items-center sm:justify-between sm:gap-6">
      <div className="flex min-w-0 gap-3">
        <span className="mt-0.5 flex size-8 shrink-0 items-center justify-center rounded-lg bg-elevated text-ink-2">
          <Icon size={16} aria-hidden />
        </span>
        <div className="min-w-0">
          <p className="text-sm font-semibold text-ink">{title}</p>
          <p className="text-sm text-ink-2">{description}</p>
        </div>
      </div>
      <div className="flex shrink-0 flex-wrap gap-2 pl-11 sm:pl-0">{children}</div>
    </div>
  );
}

export default function Settings() {
  const { state, dispatch, currency, privacy, saveFailed } = useFinance();
  const { show } = useToast();
  const fileRef = useRef(null);
  const [pendingImport, setPendingImport] = useState(null);
  const [importError, setImportError] = useState('');
  const [importing, setImporting] = useState(false);
  const [confirm, setConfirm] = useState(null);

  const counts = `${state.transactions.length} transactions, ${state.subscriptions.length} subscriptions, ${state.goals.length} goals`;

  const exportCsv = () => {
    if (state.transactions.length === 0) return show({ message: 'There are no transactions to export yet.' });
    downloadFile(`ledgerly-transactions-${todayISO()}.csv`, `\uFEFF${transactionsToCsv(state.transactions, currency)}`, 'text/csv;charset=utf-8');
    show({ message: `Exported ${state.transactions.length} transactions to CSV.`, tone: 'success' });
  };

  const exportJson = () => {
    downloadFile(`ledgerly-backup-${todayISO()}.json`, JSON.stringify(toBackup(state), null, 2), 'application/json');
    show({ message: 'Backup downloaded.', tone: 'success' });
  };

  const onFile = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setImportError('');
    if (file.size > maxImportBytes) return setImportError('That file is larger than 5 MB, which is too big for a Ledgerly backup.');
    setImporting(true);
    try {
      const parsed = JSON.parse(await file.text());
      const result = validateBackup(parsed);
      if (!result.ok) setImportError(result.error);
      else setPendingImport({ ...result, fileName: file.name });
    } catch {
      setImportError('That file isn’t valid JSON. Choose a backup exported from Ledgerly.');
    } finally {
      setImporting(false);
    }
  };

  const applyImport = () => {
    dispatch({ type: 'data/replace', state: pendingImport.state });
    const skipped = pendingImport.dropped ? ` ${pendingImport.dropped} invalid record${pendingImport.dropped === 1 ? ' was' : 's were'} skipped.` : '';
    show({ message: `Backup restored.${skipped}`, tone: 'success' });
    setPendingImport(null);
  };

  const confirmActions = {
    reset: {
      title: 'Reset to demo data?',
      message: 'All your transactions, subscriptions and goals will be replaced with sample data. Export a backup first if you want to keep them.',
      label: 'Reset data',
      run: () => {
        dispatch({ type: 'data/replace', state: createDemoState(state.settings) });
        show({ message: 'Demo data restored.', tone: 'success' });
      },
    },
    clear: {
      title: 'Erase all data?',
      message: 'This permanently deletes every transaction, subscription and goal stored in this browser. This can’t be undone.',
      label: 'Erase everything',
      run: () => {
        dispatch({ type: 'data/replace', state: { settings: state.settings, transactions: [], subscriptions: [], goals: [] } });
        show({ message: 'All data erased. You’re starting fresh.' });
      },
    },
  };
  const active = confirm ? confirmActions[confirm] : null;
  const pendingCounts = pendingImport
    ? `${pendingImport.state.transactions.length} transactions, ${pendingImport.state.subscriptions.length} subscriptions and ${pendingImport.state.goals.length} goals`
    : '';

  return (
    <>
      <PageHeader title="Settings" description="Display preferences and full control over your data." />
      <div className="grid gap-4">
        <Card title="Currency" description="Changes the symbol and formatting. Amounts are not converted.">
          <div role="radiogroup" aria-label="Currency" className="grid grid-cols-2 gap-2 sm:grid-cols-4">
            {currencies.map((c) => {
              const selected = currency === c.code;
              return (
                <button
                  key={c.code}
                  type="button"
                  role="radio"
                  aria-checked={selected}
                  onClick={() => dispatch({ type: 'settings/update', patch: { currency: c.code } })}
                  className={`flex items-center gap-3 rounded-xl border p-3 text-left transition-colors ${
                    selected ? 'border-accent bg-accent-soft ring-1 ring-accent' : 'border-subtle hover:bg-elevated'
                  }`}
                >
                  <span className={`flex size-9 items-center justify-center rounded-lg text-lg font-bold ${selected ? 'bg-accent text-white' : 'bg-elevated text-ink'}`}>
                    {c.symbol}
                  </span>
                  <span className="min-w-0">
                    <span className="block text-sm font-semibold text-ink">{c.code}</span>
                    <span className="block truncate text-xs text-ink-2">{c.label}</span>
                  </span>
                </button>
              );
            })}
          </div>
        </Card>

        <Card title="Privacy">
          <Row icon={EyeOff} title="Privacy blur" description="Blur every amount, chart label and balance — handy on shared or public screens.">
            <Switch checked={privacy} onChange={(v) => dispatch({ type: 'settings/update', patch: { privacy: v } })} label="Privacy blur" />
          </Row>
        </Card>

        <Card title="Your data" description={`Stored only in this browser · ${counts}`}>
          <div className="divide-y divide-subtle">
            <Row icon={FileSpreadsheet} title="Export transactions" description="A .csv file that opens in Excel, Numbers or Google Sheets.">
              <Button icon={Download} onClick={exportCsv}>
                Export CSV
              </Button>
            </Row>
            <Row icon={FileJson} title="Backup & restore" description="Save everything as JSON, or restore from a previous backup.">
              <Button icon={Download} onClick={exportJson}>
                Export JSON
              </Button>
              <Button icon={Upload} onClick={() => fileRef.current?.click()} disabled={importing}>
                {importing ? 'Reading…' : 'Import JSON'}
              </Button>
              <input ref={fileRef} type="file" accept="application/json,.json" className="sr-only" tabIndex={-1} onChange={onFile} aria-hidden />
            </Row>
            {importError && (
              <p role="alert" className="rounded-lg border border-[#FECACA] bg-expense-soft px-4 py-3 text-sm font-medium text-expense">
                {importError}
              </p>
            )}
            <Row icon={RotateCcw} title="Reset to demo data" description="Replace everything with two months of sample activity.">
              <Button onClick={() => setConfirm('reset')}>Reset</Button>
            </Row>
            <Row icon={Eraser} title="Erase all data" description="Start completely fresh with an empty ledger.">
              <Button variant="danger" onClick={() => setConfirm('clear')}>
                Erase
              </Button>
            </Row>
          </div>
        </Card>

        <p className="flex items-center justify-center gap-2 py-2 text-xs text-muted">
          <HardDrive size={14} aria-hidden />
          {saveFailed ? 'Saving is unavailable in this browser — changes last until you close the tab.' : 'All changes save automatically to this device.'}
        </p>
      </div>

      <ConfirmDialog
        open={Boolean(pendingImport)}
        title="Restore this backup?"
        message={pendingImport ? `“${pendingImport.fileName}” contains ${pendingCounts}. It will replace everything currently in Ledgerly.` : ''}
        confirmLabel="Replace my data"
        tone="primary"
        onConfirm={applyImport}
        onCancel={() => setPendingImport(null)}
      />
      <ConfirmDialog
        open={Boolean(active)}
        title={active?.title}
        message={active?.message}
        confirmLabel={active?.label}
        onConfirm={() => {
          active.run();
          setConfirm(null);
        }}
        onCancel={() => setConfirm(null)}
      />
    </>
  );
}
