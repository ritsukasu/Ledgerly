export const currencies = [
  { code: 'PHP', symbol: '₱', label: 'Philippine Peso' },
  { code: 'USD', symbol: '$', label: 'US Dollar' },
  { code: 'EUR', symbol: '€', label: 'Euro' },
  { code: 'GBP', symbol: '£', label: 'British Pound' },
];

export const currencyCodes = currencies.map((c) => c.code);

const formatters = new Map();

function getFormatter(code, compact) {
  const key = `${code}:${compact}`;
  if (!formatters.has(key)) {
    formatters.set(
      key,
      new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: code,
        currencyDisplay: 'narrowSymbol',
        notation: compact ? 'compact' : 'standard',
        minimumFractionDigits: compact ? 0 : 2,
        maximumFractionDigits: compact ? 1 : 2,
      }),
    );
  }
  return formatters.get(key);
}

export function formatMoney(cents, code = 'PHP', { signed = false, compact = false } = {}) {
  const safe = Number.isFinite(cents) ? Math.round(cents) : 0;
  const text = getFormatter(code, compact).format(Math.abs(safe) / 100);
  if (safe < 0) return `−${text}`;
  if (signed && safe > 0) return `+${text}`;
  return text;
}

export function parseAmount(input) {
  const raw = String(input ?? '').replace(/[,\s]/g, '');
  const match = /^(-?)(\d*)(?:\.(\d*))?$/.exec(raw);
  if (!match || (match[2] === '' && !match[3])) return NaN;
  const [, sign, whole, fraction = ''] = match;
  const padded = `${fraction}000`;
  let cents = Number(whole || '0') * 100 + Number(padded.slice(0, 2));
  if (Number(padded[2]) >= 5) cents += 1;
  if (!Number.isSafeInteger(cents)) return NaN;
  return sign ? -cents : cents;
}

export function centsToInput(cents) {
  return Number.isFinite(cents) ? (cents / 100).toFixed(2) : '';
}

export function validateAmount(input, { max = 1_000_000_000_00 } = {}) {
  if (String(input ?? '').trim() === '') return { error: 'Enter an amount.' };
  const cents = parseAmount(input);
  if (Number.isNaN(cents)) return { error: 'Enter a valid number, like 1250.50.' };
  if (cents < 0) return { error: 'Amount can’t be negative.' };
  if (cents === 0) return { error: 'Amount must be greater than zero.' };
  if (cents > max) return { error: 'That amount is too large.' };
  return { cents };
}

export function percent(part, whole) {
  if (!Number.isFinite(part) || !Number.isFinite(whole) || whole === 0) return null;
  return (part / whole) * 100;
}

export function formatPercent(value, digits = 1) {
  if (value === null || !Number.isFinite(value)) return '—';
  return `${value.toFixed(digits)}%`;
}
