# Frontend: StockPulse (Inventory & Warehouse Management SaaS)

The web application for the Inventory & Warehouse Management System, branded **StockPulse**. One React codebase serves every user group:

- **Super Admin:** platform screens for tenant companies, subscriptions, billing and platform staff.
- **Company users:** Company Admin, Warehouse Manager, Purchase Officer, Sales Officer, Warehouse Staff and Accountant. Each role sees only the menus and actions its permissions allow.
- **Later:** a mobile-first, scan-based screen for warehouse staff, plus supplier and customer portals.

> **Status:** Frontend Sets 01–03 are done and run on **mock data** (no backend needed). The screens are converted from the Stitch designs one set at a time.

## Progress

| Set | Area | Status |
|---|---|---|
| 01 | Landing, environment choice, logins, password reset, company registration | ✅ Done |
| 02 | Super Admin: dashboard, companies, subscriptions & plans, billing & invoices, transactions, platform users, roles & permissions, notifications | ✅ Done |
| 03 | Company Admin: dashboard, company profile & branding, branches & warehouses, warehouse details, zones/racks/bins & labels, units/categories/tax, numbering/costing/approval rules, document & notification settings, staff, roles & permissions | ✅ Done |
| 04 | Products | ⏳ Planned |
| 05 | Inventory | ⏳ Planned |
| 06 | Purchasing | ⏳ Planned |
| 07 | Sales & Delivery | ⏳ Planned |
| 08 | Costing & Finance | ⏳ Planned |
| 09–10 | Remaining screens, Reports | ⏳ Planned |

Menu items for modules that aren't built yet show a **Soon** badge and open a short "coming soon" page.

## Tech stack

| Purpose | Technology |
|---|---|
| UI library | React 19 |
| Language | TypeScript (strict, no `enum`: uses string unions) |
| Build tool / dev server | Vite |
| Styling | Tailwind CSS v4 (design tokens in `src/index.css`) |
| Routing | React Router (`createBrowserRouter`) |
| Forms & validation | React Hook Form + Zod |
| Icons | lucide-react |
| Barcodes | JsBarcode (Code 128 and EAN-13 labels) |
| Linting | oxlint |

## Getting started

```bash
cd frontend
npm install
cp .env.example .env      # optional: the defaults use mock data
npm run dev               # http://localhost:5173
```

### Test accounts (mock mode only)

The test logins are listed at the top of [`src/mocks/data/users.ts`](src/mocks/data/users.ts):

| Who | Environment | Sign in at |
|---|---|---|
| Super Admin (full access) | Sandbox and Production | `/login/super-admin` |
| Billing and Onboarding staff (limited permissions) | Sandbox and Production | `/login/super-admin` |
| Company Admin, Demo Traders | Sandbox | `/login/company` (company `demo-traders`) |
| Company Admin, Al-Noor Distributors | Production | `/login/company` (company `al-noor-distributors`) |
| Warehouse Manager, Al-Noor (limited role, one warehouse) | Production | `/login/company` (company `al-noor-distributors`) |

Pick the environment first on `/environment`. Sandbox and Production keep completely separate data.

Mock data is kept in the browser's **session storage**, so changes survive a page refresh. Close the tab to start again from the original sample data.

## Environment variables

| Variable | Description | Default |
|---|---|---|
| `VITE_USE_MOCK_API` | `true` = answer from mock data inside the app, `false` = call the real backend | `true` |
| `VITE_SANDBOX_API_URL` | Backend URL for the Sandbox environment | `http://localhost:3000/api` |
| `VITE_PRODUCTION_API_URL` | Backend URL for the Production environment | `http://localhost:3000/api` |

## Scripts

| Command | Purpose |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Type-check (`tsc -b`) and build for production |
| `npm run preview` | Preview the production build |
| `npm run lint` | Lint the code with oxlint |

## Folder layout

```
frontend/src/
├── components/        # Shared UI used by every portal
│   ├── form/          # TextInput, SelectInput, Checkbox, FormField, LogoUpload…
│   ├── layout/        # AppShell (sidebar, top bar, profile menu, notifications, search), PageHeader
│   ├── permissions/   # PermissionMatrixTable (modules × actions)
│   ├── table/         # DataTable, Pagination, TableToolbar
│   └── ui/            # Button, Modal, ConfirmDialog, Tabs, StatCard, StatusBadge, Barcode, ActivityFeed…
├── config/            # App settings, storage keys, Pakistan options (provinces)
├── context/           # Auth, environment, toast and company-workspace providers
├── features/          # One folder per area
│   ├── landing/ environment/ auth/ registration/   # Set 01
│   ├── super-admin/   # Set 02
│   ├── company/       # Set 03 (dashboard, facilities, locations, catalog, rules, documents, staff, roles…)
│   └── notifications/ placeholder/
├── hooks/             # useAuth, usePermissions, useWorkspace, useAsync, useToast…
├── mocks/             # Mock "backend": sample data, stores, permission checks
├── routes/            # Paths, router, route guards (role + permission)
├── services/          # API layer: one service per resource
│   ├── api/           # HTTP client, errors, query strings
│   ├── platform/      # Super Admin APIs
│   └── company/       # Company APIs
├── types/             # Shared TypeScript types
└── utils/             # Formatting, CSV, units, pricing/tax, document numbering…
```

## How the code is organised

- **Pages never call `fetch` or touch mock data.** They call a service (e.g. `facilityService.list()`). Each service function contains the real `http` call *and* a mock branch, chosen by `VITE_USE_MOCK_API`. Switching to the real backend needs no page changes.
- **Company services never take a company id.** The company comes from the signed-in user (the backend reads it from the token), so a user can only reach their own company's data.
- **Permissions:**
  - **Role:** each role has a matrix of module × action (view, create, update, delete, approve, export). The sidebar, buttons and routes (`RequirePermission`) follow it.
  - **Mock checks:** the mock layer checks permissions again, the way the backend will.
  - **Warehouse scope:** a role can be limited to assigned warehouses. Those users only see their warehouses and the staff who work there.
- **Settings are shared, not copied:** later sets will reuse the unit conversions (`utils/units.ts`), tax and rounding (`utils/pricing.ts`) and document numbers (`utils/numbering.ts`) configured in Set 03.
- **Fixed choices live in one options file per area** (`platformOptions.ts`, `companyOptions.ts`), so labels and badge colours change in one place.
- **Pakistan localisation:**
  - **Formats:** amounts in PKR (`Rs 24,999`), NTN/STRN fields, Pakistani sample companies and cities.
  - **Tax:** the 18% GST rule and the July fiscal year.

## Main screens and routes

**Public (Set 01):** `/` landing · `/environment` · `/login/super-admin` · `/login/company` · `/forgot-password` · `/register/...` (3 steps + submitted)

**Super Admin (Set 02):** `/super-admin/dashboard` · `/companies` (list, add, details, edit) · `/subscriptions` · `/plans` · `/billing` (invoices, print) · `/transactions` · `/platform-users` · `/roles` · `/notifications`

**Company (Set 03):**

| Route | Screen |
|---|---|
| `/app/dashboard` | Operations dashboard (follows the warehouse picked in the top bar) |
| `/app/settings/profile` | Company profile, tax registration and document branding preview |
| `/app/warehouses`, `/app/warehouses/:id` | Branches & warehouses list, warehouse details (tabs) |
| `/app/locations`, `/app/locations/labels` | Zones, racks & bins, bulk creation, barcode label printing |
| `/app/settings/units-tax` | Units & conversions, categories & brands, taxes, currency & rounding, sample product |
| `/app/settings/rules` | Document numbering, costing method, negative stock, reorder defaults, approval limits |
| `/app/settings/documents` | Document templates, barcode labels, alert rules, notification preferences, reminders |
| `/app/staff` | Staff: invite, edit, assign warehouses, activate/deactivate |
| `/app/roles` | Company roles and permission matrix |
| `/app/notifications` | All notifications |
