const formulaPrefix = /^[=+\-@\t\r]/;

export function escapeCsvCell(value) {
  let text = value === null || value === undefined ? '' : String(value);
  if (formulaPrefix.test(text) && Number.isNaN(Number(text))) text = `'${text}`;
  if (/[",\r\n]/.test(text)) text = `"${text.replace(/"/g, '""')}"`;
  return text;
}

export function toCsv(rows) {
  return rows.map((row) => row.map(escapeCsvCell).join(',')).join('\r\n');
}

export function transactionsToCsv(transactions, currency) {
  const header = ['Date', 'Type', 'Category', 'Amount', 'Signed Amount', 'Currency', 'Payment Method', 'Note'];
  const rows = [...transactions]
    .sort((a, b) => a.date.localeCompare(b.date))
    .map((t) => [
      t.date,
      t.type === 'income' ? 'Income' : 'Expense',
      t.category,
      (t.amount / 100).toFixed(2),
      ((t.type === 'income' ? t.amount : -t.amount) / 100).toFixed(2),
      currency,
      t.method,
      t.note,
    ]);
  return toCsv([header, ...rows]);
}

export function downloadFile(filename, content, mime) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
