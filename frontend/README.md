# Frontend: Inventory & Warehouse Management SaaS

The web application for the Inventory & Warehouse Management System. One React codebase serves every user group:

- **Company users:** Owner/Admin, Warehouse Manager, Purchase Officer, Sales Officer and Accountant use the desktop dashboard.
- **Warehouse staff:** a mobile-first, scan-based task screen (receive, put away, pick, pack, count) for low-cost Android phones.
- **Portals:** separate, simplified screens for suppliers and customers.
- **Super Admin:** platform screens for managing tenant companies and subscriptions.

> **Status:** Not started. This folder holds only this README until development begins.

## Tech stack (planned)

| Purpose | Technology |
|---|---|
| UI library | React |
| Language | TypeScript |
| Build tool / dev server | Vite |
| Styling | Tailwind CSS |
| Routing | React Router |
| Server state / API calls | TanStack Query + Axios |
| Forms & validation | React Hook Form + Zod |
| Tables & charts | TanStack Table, Recharts |
| Barcode scanning | Camera-based scanning library (to be chosen) and hardware scanners |
| Languages | English + Urdu (RTL) via i18n |
| Testing | Vitest + React Testing Library |

## Planned folder layout

```
frontend/
├── public/
├── src/
│   ├── app/            # App shell, routing, providers
│   ├── features/       # One folder per module: products, inventory, purchasing, sales, finance, reports
│   ├── components/     # Shared UI components
│   ├── layouts/        # Dashboard, mobile-task and portal layouts
│   ├── lib/            # API client, auth, helpers
│   ├── i18n/           # English and Urdu translations
│   └── main.tsx
├── index.html
├── package.json
└── vite.config.ts
```

## Main screens (planned)

- Login, company selection, role-based dashboard
- Products, variants, batches, barcodes
- Warehouses, bins, stock levels, transfers, cycle counts
- Purchase orders, goods receiving, supplier invoices
- Quotations, sales orders, pick lists, dispatch, FBR invoices
- Customer and supplier ledgers, payments, aging
- Reports: stock valuation, dead stock, ABC, margin, reorder suggestions
- Warehouse staff task inbox (mobile)
- Supplier portal and customer portal

## Getting started (after the project is created)

```bash
cd frontend
npm install
cp .env.example .env      # set VITE_API_URL to the backend address
npm run dev               # starts on http://localhost:5173
```

## Environment variables (planned)

| Variable | Description | Example |
|---|---|---|
| `VITE_API_URL` | Backend API base URL | `http://localhost:3000/api` |

## Scripts (planned)

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Build for production |
| `npm run preview` | Preview the production build |
| `npm run test` | Run unit tests |
| `npm run lint` | Lint the code |
