<div align="center">

<img src="docs/brand/ledgerly-app-icon.svg" width="72" height="72" alt="Ledgerly logo" />

# Ledgerly

**A private, local-first money dashboard: income, spending, subscriptions and savings goals, all in your browser.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open_Ledgerly-0F766E?style=for-the-badge)](https://ritsukasu.github.io/ledgerly/)

[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Zero Backend](https://img.shields.io/badge/Backend-None-111827)](#privacy-guarantee)
[![License: MIT](https://img.shields.io/badge/License-MIT-4B5563.svg)](LICENSE)

</div>

<br />

![Ledgerly overview dashboard](docs/screenshots/overview-dashboard.png)

## Why Ledgerly?

- **Private by default.** Your finances never leave your device. No servers, no analytics, no third-party scripts.
- **Zero logins, zero bank links.** Open the page and start tracking. There's no account to create and no credentials to hand over.
- **Clearer than a spreadsheet.** Live KPIs, charts, subscription burn rate and goal progress update the moment you add a transaction.

## Features

| | |
|---|---|
| **Overview Dashboard** | Total balance, monthly income and expenses, net savings rate, an interactive Income vs. Expense bar chart, a category donut chart, recent activity and upcoming renewals. Step back through previous months. |
| **Transaction Ledger** | Quick-add and full-edit modal, inline quick edit (Enter saves, Esc cancels), live search, type, category and month filters, sortable columns, and delete with an **Undo** toast. |
| **Subscription Radar** | Monthly and yearly bills normalized into a **monthly burn rate**, live renewal countdowns ("Renews in 3 days"), and a one-click active/paused switch. |
| **Savings Goals** | Animated progress bars, target dates, remaining amount, the monthly amount needed to stay on track, and **Add funds / Withdraw** actions with overdraw protection. |
| **Privacy Blur** | One click in the header blurs every amount, chart axis and tooltip, for when you're on a shared or public screen. |
| **Multi-currency** | Switch the display currency between `₱` PHP, `$` USD, `€` EUR and `£` GBP instantly (formatting only, no exchange-rate conversion). |
| **Export / Import** | Excel-ready `.csv` export (UTF-8 BOM, quote escaping, formula-injection guard), full JSON backup, validated JSON restore, reset to demo data, and erase all. |

## Screenshots

| Overview | Transactions (search + filters active) |
|---|---|
| ![Overview](docs/screenshots/overview-dashboard.png) | ![Transactions ledger](docs/screenshots/transactions-ledger.png) |
| **Subscription Radar** | **Savings Goals** |
| ![Subscription radar](docs/screenshots/subscription-radar.png) | ![Savings goals](docs/screenshots/savings-goals.png) |

<p align="center">
  <img src="docs/screenshots/mobile-view.png" width="300" alt="Ledgerly on a 390×844 phone" />
  <br />
  <sub>Mobile (390×844): hamburger menu opens a slide-over navigation drawer</sub>
</p>

## Brand

The mark, "the Ledger L", is a solid white **L** with a rounded stem top, a curved inner fold and a flat shelf. Three rounded mint bars rise inside its corner from low to high: a ledger line holding growing balances. The wordmark is Plus Jakarta Sans SemiBold (600, −0.02em), with "ly" in the accent teal (mint on dark). Every file in [`docs/brand/`](docs/brand) is pure vector with outlined text and no strokes, so it needs no font to render.

Regenerate them with `python3 scripts/build-brand.py`. You need `pip install fonttools brotli` first.

| File | Use |
|---|---|
| `ledgerly-lockup.svg` / `ledgerly-lockup-dark.svg` | Horizontal lockup, 240×64, for light and dark backgrounds |
| `ledgerly-stacked.svg` | Centered stacked lockup for social and app listings |
| `ledgerly-icon.svg` | Standalone mark, 64×64 (UI and nav, 24px and up) |
| `ledgerly-app-icon.svg` / `-512.png` | App icon with lighting and gradients |
| `ledgerly-favicon.svg` | Pixel-snapped 32-unit version with heavier strokes, for 16–32px |

## Local development

Requires **Node.js 20+**.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # production build in dist/
npm run preview    # serve dist/ at http://localhost:4173
```

### Regenerating screenshots

`scripts/capture.mjs` uses Playwright to capture all five screenshots (desktop at 1440×900 @2x, mobile at 390×844 @3x) from a running preview server.

```bash
npm run build && npm run preview          # terminal 1
npx playwright install chromium           # first time only
npm run capture                           # terminal 2 → docs/screenshots/
```

Set `LEDGERLY_URL` to capture from another address, or `CHROME_PATH` to use an installed Chrome.

## Deploying to GitHub Pages

The repo is ready to deploy as is:

- `vite.config.js` sets `base: './'`, so asset paths resolve under any `/<repo-name>/` sub-path.
- Navigation uses hash routes (`#/transactions`), so deep links work on Pages without a 404 fallback.
- `.github/workflows/deploy.yml` builds and deploys `dist/` on every push to `main`.

1. Push this project to a GitHub repository named `ledgerly`: `git remote add origin https://github.com/ritsukasu/ledgerly.git`.
2. Open **Settings → Pages** and set **Source** to **GitHub Actions**.
3. Push to `main`. The site goes live at `https://ritsukasu.github.io/ledgerly/` (or `https://ritsukasu.github.io/<repo-name>/` if you name the repo differently).
4. If your repo isn't named `ledgerly`, update the **Live Demo** badge link at the top of this README.

## Project structure

```
src/
├── App.jsx                     # shell, hash routing, global add/edit modal
├── main.jsx                    # providers
├── index.css                   # design tokens (CSS variables) + Tailwind theme
├── context/
│   ├── FinanceContext.jsx      # useReducer store, autosave, cross-tab sync
│   └── financeReducer.js       # all state transitions
├── data/
│   ├── categories.js           # categories, payment methods, palettes
│   └── seed.js                 # demo data generated relative to today
├── utils/
│   ├── money.js                # integer-cent parsing, formatting, validation
│   ├── date.js                 # local dates, renewal roll-forward, countdowns
│   ├── finance.js              # KPIs, series, breakdowns, burn rate
│   ├── schema.js               # versioned schema, migrations, validation
│   ├── storage.js              # localStorage load/save + corruption recovery
│   ├── csv.js                  # CSV escaping and downloads
│   └── id.js
└── components/
    ├── ui/                     # Button, Card, Badge, Input, Modal, Toast, Switch…
    ├── charts/                 # hand-built SVG bar + donut charts
    ├── layout/                 # Sidebar, MobileDrawer, Header, Logo
    ├── dashboard/ transactions/ subscriptions/ goals/ settings/
```

### Data model (`localStorage["ledgerly:data"]`)

```js
{
  version: 2,
  settings: { currency: 'PHP', privacy: false, sidebarCollapsed: false },
  transactions: [{ id, type: 'income' | 'expense', amount, category, date: 'YYYY-MM-DD', method, note, createdAt }],
  subscriptions: [{ id, name, amount, cycle: 'monthly' | 'yearly', category, startDate, active }],
  goals: [{ id, name, target, saved, targetDate, color }],
  updatedAt
}
```

- **Amounts are integer cents.** Input is parsed digit by digit (no `parseFloat`), so `0.1 + 0.2` problems never reach your totals.
- **Yearly subscriptions** add `amount ÷ 12` to the monthly burn. Renewal dates roll forward from the billing date and clamp to month end (Jan 31 → Feb 28).
- **Savings rate** = net ÷ income. With no income it shows `—` instead of dividing by zero.
- **Corrupted storage** is set aside under `ledgerly:corrupt-backup` and the app recovers with demo data. Individual bad records are dropped and you get a notice.
- **Imports** are checked for the app signature, schema version and every record before a confirmation dialog appears. Nothing is overwritten until you confirm.

## Accessibility

Ledgerly is keyboard-first. It has visible focus rings, a mobile navigation drawer that traps focus and closes with `Esc` or a tap outside, a skip link, focus-trapped modals that close with `Esc` and return focus, `aria-sort` on sortable columns, `role="switch"` toggles, labelled icon buttons, live regions for toasts and result counts, and charts you can reach by keyboard. Text colors meet WCAG AA (≥ 4.5:1), and motion respects `prefers-reduced-motion`.

## Privacy guarantee

Ledgerly has **no backend**. Everything you enter is stored only in your browser's `localStorage` on this device:

- No network requests carry your data. The app makes none after loading, and the fonts are bundled.
- No cookies, analytics, ads or tracking scripts.
- Clearing site data or using **Settings → Erase all data** removes everything. Export a JSON backup first if you want to keep it, or to move between devices.

## License

[![License: MIT](https://img.shields.io/badge/License-MIT-4B5563.svg)](LICENSE)

Released under the [MIT License](LICENSE).
