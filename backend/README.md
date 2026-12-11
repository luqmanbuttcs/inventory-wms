# Backend: Inventory & Warehouse Management SaaS

The REST API and business logic for the Inventory & Warehouse Management System. It is a **multi-tenant** service: every company (tenant) sees only its own data, and the Super Admin manages tenants and subscriptions.

> **Status:** Not started. The frontend currently runs on mock data. The [API contract](#api-the-frontend-already-expects) below lists the endpoints it will call once this backend exists.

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

## API the frontend already expects

The frontend's service layer (`frontend/src/services/`) already contains the real HTTP calls. They are switched off while `VITE_USE_MOCK_API=true`. The mock layer (`frontend/src/mocks/`) behaves like this API should, including its validation rules and error codes. Build the endpoints below to match, under the `/api` prefix.

**Rules every endpoint must follow**
- **Company endpoints (`/company/...`) never take a company id.** The company comes from the signed-in user's token, so nobody can reach another company's data.
- **Permissions on every request:** check the user's role, which grants module × action pairs (view, create, update, delete, approve, export) on modules such as products, inventory, warehouses, purchasing, sales, finance, reports, staff and settings.
- **Warehouse scope:** roles marked "assigned" only see their assigned warehouses and branches, and the staff working there. Anything else returns **404**, so its existence isn't revealed.
- **Separate environments:** Sandbox and Production keep separate data.
- **Errors:** return `{ message, code }` with codes the frontend already handles, such as `CODE_TAKEN`, `EMAIL_TAKEN`, `NAME_TAKEN`, `PRIMARY_REQUIRED`, `LAST_ADMIN` and `SEQUENCE_BACKWARDS`.
- **Lists:** accept `page` and `pageSize` and return `{ items, total, page, pageSize }`.

**Auth & registration**
- `POST /auth/super-admin/login`, `POST /auth/company/login`, `POST /auth/logout`
- `POST /auth/forgot-password`, `POST /auth/reset-password`
- `POST /registrations`

**Platform (Super Admin)**
- **Dashboard:** `GET /platform/dashboard`, `GET /platform/search?q=`
- **Companies:**
  - `GET/POST /platform/companies`, `GET/PUT /platform/companies/:id`
  - `GET /platform/companies/:id/users`, `GET /platform/companies/:id/activity`
  - `GET /platform/companies/slug-available`
- **Plans and subscriptions:**
  - `GET/POST /platform/plans`, `PUT /platform/plans/:id`, `POST /platform/plans/:id/status`
  - `GET /platform/subscriptions`, `GET /platform/subscriptions/:id`, `GET /platform/subscriptions/counts`, `GET /platform/subscriptions/export`
- **Billing:**
  - `GET /platform/invoices`, `GET /platform/invoices/:id`, `GET /platform/invoices/summary`, `POST /platform/invoices/:id/void`
  - `GET /platform/transactions`, `GET /platform/transactions/:id`, `GET /platform/transactions/export`, `POST /platform/transactions/:id/refund`
- **Platform staff and roles:**
  - `GET/POST /platform/users`, `PUT /platform/users/:id`, `POST /platform/users/:id/status`
  - `GET/POST /platform/roles`, `PUT /platform/roles/:id`, `PUT /platform/roles/:id/permissions`, `GET /platform/roles/:id/users`
- **Notifications:** `GET /platform/notifications`, `POST /platform/notifications/:id/read`, `POST /platform/notifications/read-all`

**Company**
- **Context and dashboard:** `GET /company/context`, `GET /company/dashboard?facilityId=`, `GET /company/search?q=`
- **Profile:** `GET/PUT /company/profile`
- **Facilities:** `GET/POST /company/facilities`, `GET/PUT /company/facilities/:id`, `POST /company/facilities/:id/status`
- **Locations:**
  - `GET /company/warehouses/:id/locations`, `GET /company/warehouses/:id/bins`
  - `POST /company/warehouses/:id/zones`, `PUT /company/zones/:id`, `POST /company/zones/:id/racks`, `POST /company/zones/:id/bins/bulk`
  - `POST /company/racks/:id/bins`, `PUT /company/bins/:id`, `POST /company/bins/:id/status`, `POST /company/bins/lookup`
- **Catalog settings:**
  - `GET /company/settings/catalog`, `PUT /company/settings/general`
  - `POST /company/units`, `PUT /company/units/:id`, `POST /company/units/:id/status`
  - `POST /company/categories`, `PUT /company/categories/:id`, `POST /company/categories/:id/status`, `POST /company/brands`
  - `POST /company/taxes`, `PUT /company/taxes/:id`, `POST /company/taxes/:id/default`, `POST /company/taxes/:id/status`
- **Rules and documents:** `GET/PUT /company/settings/rules`, `GET/PUT /company/settings/documents`
- **Staff:** `GET/POST /company/staff`, `PUT /company/staff/:id`, `POST /company/staff/:id/status`, `POST /company/staff/:id/resend-invite`
- **Roles:** `GET/POST /company/roles`, `PUT/DELETE /company/roles/:id`, `PUT /company/roles/:id/permissions`, `GET /company/roles/:id/staff`
- **Notifications:** `GET /company/notifications`, `POST /company/notifications/:id/read`, `POST /company/notifications/read-all`

The exact request and response shapes are the TypeScript types in `frontend/src/types/`.
