# Inventory & Warehouse Management SaaS

A multi-tenant, cloud-based **Inventory and Warehouse Management System (IWMS)** for small and mid-size businesses in **Pakistan**: wholesalers, distributors, retailers, manufacturers and 3PL warehouses.

It brings purchasing, warehouse operations, sales and stock costing into one live system, with a simple phone-based app for warehouse staff and built-in Pakistani requirements such as PKR, FBR sales tax and Digital Invoicing.

> **Status:** Phase 2, project setup. No application code yet.

---

## Why this product

Most Pakistani SMBs still track stock in registers or spreadsheets. That leads to stock-outs, overstock, lost or expired stock, picking errors and no clear view of cost and margin. Global tools (Zoho Inventory, inFlow, Odoo, Cin7, Fishbowl) are expensive, priced in USD and don't support FBR. Local tools focus on accounting and POS rather than warehouse work.

See the full Phase 1 research: [docs/phase-1-research/research-report.md](docs/phase-1-research/research-report.md)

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
| Frontend | React + TypeScript + Vite ([frontend/README.md](frontend/README.md)) |
| Backend | Node.js + NestJS + TypeScript ([backend/README.md](backend/README.md)) |
| Database | PostgreSQL |
| Version control | Git + GitHub |

## Repository structure

```
inventory-warehouse-management-saas/
├── frontend/          # React web app (admin, staff, portals, mobile-friendly scanner UI)
│   └── README.md
├── backend/           # NestJS REST API, business logic, PostgreSQL access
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

Setup steps for each app are in its own README. They will be filled in as development starts.

## Project phases

| Phase | Description | Status |
|---|---|---|
| 1 | Research & product understanding | ✅ Done |
| 2 | Environment & repository setup | 🟡 In progress |
| 3+ | Requirements, design and development | ⏳ Planned |
