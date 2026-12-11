# Inventory & Warehouse Management SaaS

A multi-tenant, cloud-based **Inventory and Warehouse Management System (IWMS)** for small and mid-size businesses in **Pakistan**: wholesalers, distributors, retailers, manufacturers and 3PL warehouses.

It brings purchasing, warehouse operations, sales and stock costing into one live system, with a simple phone-based app for warehouse staff and built-in Pakistani requirements such as PKR, FBR sales tax and Digital Invoicing.

> **Status:** Phase 3, frontend development. Frontend Sets 01–03 (public pages, Super Admin portal, Company Admin setup) are built and run on mock data. The NestJS backend has not started yet.

The product is branded **StockPulse**.

---

## Why this product

Most Pakistani SMBs still track stock in registers or spreadsheets. That leads to stock-outs, overstock, lost or expired stock, picking errors and no clear view of cost and margin. Global tools (Zoho Inventory, inFlow, Odoo, Cin7, Fishbowl) are expensive, priced in USD and don't support FBR. Local tools focus on accounting and POS rather than warehouse work.

See the full Phase 1 research: [docs/phase-1-research/research-report.md](docs/phase-1-research/research-report.md)

## What works today

The frontend runs on its own with built-in mock data. See [frontend/README.md](frontend/README.md) for test accounts and every screen.

- **Public pages (Set 01):**
  - Landing page and Sandbox / Production choice
  - Super Admin and company logins, password reset
  - 3-step company registration
- **Super Admin portal (Set 02):**
  - Platform dashboard
  - Tenant companies: add, edit, suspend
  - Subscriptions and plans
  - Billing with printable invoices
  - Payment transactions with refunds
  - Platform staff, roles & permissions, notifications
- **Company Admin portal (Set 03):**
  - Operations dashboard with a warehouse filter
  - Company profile and document branding
  - Branches & warehouses
  - Zones, racks and bin locations with barcode labels
  - Units of measure, categories, brands and FBR tax rules
  - Document numbering, costing method and approval limits
  - Document templates and notification preferences
  - Staff, roles and permissions, including access limited to assigned warehouses

## Planned core modules

| Module | Highlights |
|---|---|
| **Platform (Super Admin)** | Tenant companies, subscription plans, usage, billing |
| **Company setup** | Branches, warehouses, zones/racks/bins, users, roles and permissions |
| **Products** | Categories, variants, units of measure, barcodes, batches/lots, serial numbers, expiry |
| **Inventory** | Real-time stock per location, adjustments, transfers, cycle counts, reorder points |
| **Purchasing** | Suppliers, purchase requests, purchase orders, goods receiving, supplier invoices, 3-way matching |
| **Sales** | Customers, price lists, quotations, sales orders, pick/pack/dispatch, returns |
| **Finance** | Receivables, payables, customer credit (udhaar) ledgers, aging, FIFO / weighted average costing |
| **Compliance (Pakistan)** | 18% sales tax (+4% for unregistered buyers), FBR Digital Invoicing |
| **Portals** | Supplier portal and customer portal |
| **Reports** | Stock valuation, dead stock, ABC analysis, margin, reorder suggestions |
| **Mobile warehouse app** | Scan-based receive, put-away, pick, pack and count tasks |

## User roles

Super Admin · Company Admin / Owner · Warehouse Manager · Purchase Officer · Sales Officer · Warehouse Staff · Accountant · Supplier (portal) · Customer (portal)

## Tech stack

| Layer | Technology |
|---|---|
| Frontend | React + TypeScript + Vite + Tailwind CSS ([frontend/README.md](frontend/README.md)) |
| Backend | Node.js + NestJS + TypeScript ([backend/README.md](backend/README.md)) |
| Database | PostgreSQL |
| Version control | Git + GitHub |

## Repository structure

```
inventory-wms/
├── frontend/          # React web app: Super Admin and company portals (Sets 01–03 built)
│   └── README.md
├── backend/           # NestJS REST API (not started yet; README lists the API the frontend expects)
│   └── README.md
├── docs/              # Research, requirements and design documents
│   └── phase-1-research/
├── README.md
└── .gitignore
```

## Prerequisites

- [Git](https://git-scm.com/)
- [Node.js](https://nodejs.org/) 20 LTS or newer (includes npm)
- [PostgreSQL](https://www.postgresql.org/) 16 or newer
- VS Code (or Antigravity IDE) with the Claude Code extension

## Getting started

```bash
git clone https://github.com/luqmanbuttcs/inventory-wms.git
cd inventory-wms
```

Run the frontend (no backend or database needed yet):

```bash
cd frontend
npm install
npm run dev               # http://localhost:5173
```

More setup details are in each app's README.

## Project phases

| Phase | Description | Status |
|---|---|---|
| 1 | Research & product understanding | ✅ Done |
| 2 | Environment & repository setup | ✅ Done |
| 3 | Frontend development (Stitch designs → React), set by set | 🟡 In progress: Sets 01–03 done |
| 4 | Backend (NestJS + PostgreSQL) and connecting the frontend | ⏳ Planned |
| 5 | Testing, deployment and launch | ⏳ Planned |
