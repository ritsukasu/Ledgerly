<div align="center">

<h1>
  <img src="docs/brand/ledgerly-app-icon.svg" width="72" height="72" alt="Ledgerly logo" />
  <br />
  Ledgerly
</h1>

**A private, local-first money dashboard for income, spending, subscriptions, and savings goals.**

[![Live Demo](https://img.shields.io/badge/Live_Demo-Open_Ledgerly-0F766E?style=for-the-badge)](https://ritsukasu.github.io/Ledgerly/)

[![React](https://img.shields.io/badge/React-19-149ECA?logo=react&logoColor=white)](https://react.dev)
[![Vite](https://img.shields.io/badge/Vite-8-646CFF?logo=vite&logoColor=white)](https://vite.dev)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-06B6D4?logo=tailwindcss&logoColor=white)](https://tailwindcss.com)
[![Zero Backend](https://img.shields.io/badge/Backend-None-111827)](#privacy-guarantee)
[![License: MIT](https://img.shields.io/badge/License-MIT-4B5563.svg)](LICENSE)

</div>

<br />

![Ledgerly overview dashboard](docs/screenshots/overview-dashboard.png)

## Why

- **Private by default**: No servers, no analytics, and no third-party scripts.
- **No logins or bank links**: Open the page and start tracking.
- **Live insight**: KPIs, charts, burn rate, and goal progress update as you add entries.

## Features

- **Overview Dashboard**: Balance, income, expenses, savings rate, bar/donut charts, recent activity, renewals, and month stepping.
- **Transaction Ledger**: Add/edit modal, inline quick edit (`Enter` / `Esc`), search, filters, sorting, and undo-toast deletes.
- **Subscription Radar**: Monthly and yearly bills normalized to monthly burn, renewal countdowns, and active/paused toggles.
- **Savings Goals**: Progress bars, target dates, required monthly pace, and deposit/withdraw actions with overdraw checks.
- **Privacy Blur**: One-click blur for amounts, axes, and tooltips on shared screens.
- **Multi-currency**: Switch display symbols (`₱`, `$`, `€`, `£`) without exchange-rate conversion.
- **Export / Import**: Formula-safe `.csv` export, validated JSON backup/restore, demo reset, and full erase.

## Screenshots

| Overview | Transactions (search + filters active) |
|---|---|
| ![Overview](docs/screenshots/overview-dashboard.png) | ![Transactions ledger](docs/screenshots/transactions-ledger.png) |
| **Subscription Radar** | **Savings Goals** |
| ![Subscription radar](docs/screenshots/subscription-radar.png) | ![Savings goals](docs/screenshots/savings-goals.png) |

<p align="center">
  <img src="docs/screenshots/mobile-view.png" width="300" alt="Ledgerly on a 390×844 phone" />
  <br />
  <sub>Mobile (390×844): slide-over navigation drawer</sub>
</p>

## Brand

White **L** mark with rising mint bars and Plus Jakarta Sans SemiBold wordmark ("ly" in teal/mint). Assets in [`docs/brand/`](docs/brand) are pure vector with outlined text.

| File | Use |
|---|---|
| `ledgerly-lockup.svg` / `ledgerly-lockup-dark.svg` | Horizontal lockup (240×64, light/dark) |
| `ledgerly-stacked.svg` | Centered stacked lockup |
| `ledgerly-icon.svg` | Standalone mark (64×64, UI/nav 24px+) |
| `ledgerly-app-icon.svg` / `-512.png` | App icon with lighting and gradients |
| `ledgerly-favicon.svg` | 32-unit pixel-snapped mark (16–32px) |

Regenerate with `python3 scripts/build-brand.py` (requires `fonttools` and `brotli`).

## Run locally

Requires Node.js 20+.

```bash
npm install
npm run dev        # http://localhost:5173
npm run build      # dist/
npm run preview    # http://localhost:4173
