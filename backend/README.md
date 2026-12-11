# Backend: Inventory & Warehouse Management SaaS

The REST API and business logic for the Inventory & Warehouse Management System. It is a **multi-tenant** service: every company (tenant) sees only its own data, and the Super Admin manages tenants and subscriptions.

> **Status:** Not started. This folder holds only this README until development begins.

## Tech stack (planned)

| Purpose | Technology |
|---|---|
| Runtime | Node.js (20 LTS or newer) |
| Framework | NestJS |
| Language | TypeScript |
| Database | PostgreSQL |
| ORM / migrations | Prisma or TypeORM (to be decided) |
| Authentication | JWT access + refresh tokens, role-based access control |
| Validation | class-validator / class-transformer |
| API documentation | Swagger (OpenAPI) |
| Background jobs | BullMQ + Redis (reminders, reports, FBR invoice retries) |
| Testing | Jest + Supertest |

## Planned modules

| Module | Responsibility |
|---|---|
| `auth` | Login, tokens, password reset |
| `tenants` | Companies, subscription plans, limits (Super Admin) |
| `users` / `roles` | Users, roles, permissions per company |
| `warehouses` | Branches, warehouses, zones, racks, bins |
| `products` | Products, variants, units, barcodes, batches, serial numbers |
| `inventory` | Stock ledger, adjustments, transfers, cycle counts, reservations |
| `purchasing` | Suppliers, purchase orders, goods receipts, supplier invoices, 3-way matching |
| `sales` | Customers, quotations, sales orders, pick lists, dispatch, returns |
| `costing` | FIFO and weighted-average valuation, landed costs, COGS |
| `finance` | Receivables, payables, payments, customer credit (udhaar), aging |
| `tax` / `fbr` | Pakistan sales tax rules, FBR Digital Invoicing integration |
| `portals` | Supplier and customer portal APIs |
| `reports` | Valuation, dead stock, ABC, margin, reorder suggestions |
| `notifications` | Email, SMS and WhatsApp alerts |

## Design principles

- **Every stock change is a ledger entry** (receipt, issue, transfer, adjustment). Stock levels are calculated from movements, never edited directly.
- **Tenant isolation** on every query (company ID on all tenant data).
- **Database transactions** for any operation that changes stock or money.
- **Audit trail** of who changed what and when.

## Planned folder layout

```
backend/
├── src/
│   ├── modules/        # One folder per module listed above
│   ├── common/         # Guards, interceptors, filters, decorators
│   ├── config/         # Environment and app configuration
│   ├── database/       # Schema, migrations, seed data
│   └── main.ts
├── test/
├── package.json
└── tsconfig.json
```

## Getting started (after the project is created)

```bash
cd backend
npm install
cp .env.example .env      # fill in database and JWT settings
npm run migrate           # create database tables
npm run start:dev         # starts on http://localhost:3000
```

API docs will be available at `http://localhost:3000/api/docs`.

## Environment variables (planned)

| Variable | Description | Example |
|---|---|---|
| `PORT` | API port | `3000` |
| `DATABASE_URL` | PostgreSQL connection string | `postgresql://user:password@localhost:5432/iwms` |
| `JWT_SECRET` | Secret for signing access tokens | *(random string)* |
| `JWT_REFRESH_SECRET` | Secret for refresh tokens | *(random string)* |
| `REDIS_URL` | Redis connection for background jobs | `redis://localhost:6379` |
| `FBR_API_URL` / `FBR_API_TOKEN` | FBR Digital Invoicing credentials | *(from PRAL / integrator)* |

Never commit the real `.env` file.
