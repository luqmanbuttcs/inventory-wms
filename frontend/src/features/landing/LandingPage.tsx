import { useNavigate } from 'react-router'
import {
  ArrowRight,
  Building2,
  Check,
  ClipboardList,
  FlaskConical,
  Layers,
  Package,
  ScanBarcode,
  ShieldCheck,
  Truck,
  Users,
  Warehouse,
  type LucideIcon,
} from 'lucide-react'
import { Logo } from '@/components/layout/Logo'
import { Button, ButtonLink } from '@/components/ui/Button'
import { Card } from '@/components/ui/Card'
import { useEnvironment } from '@/hooks/useEnvironment'
import { PATHS } from '@/routes/paths'

/**
 * Screen 1 – Platform Welcome / Landing
 * Introduces the product. "Log In" goes to environment selection,
 * "Get Started" / "Register Your Company" opens company registration.
 */

interface Feature {
  icon: LucideIcon
  title: string
  description: string
  highlight?: boolean
}

const FEATURES: Feature[] = [
  {
    icon: Package,
    title: 'Products & SKUs',
    description: 'Central catalog with variants, barcodes, batch/lot tracking and reorder levels.',
  },
  {
    icon: Layers,
    title: 'Stock Control',
    description: 'Real-time available, committed and incoming quantities with low-stock alerts.',
  },
  {
    icon: Warehouse,
    title: 'Warehouses',
    description: 'Multi-branch bin locations, cycle counts and inter-warehouse transfers.',
  },
  {
    icon: ClipboardList,
    title: 'Purchasing',
    description: 'Purchase requests, approvals, goods receiving and supplier invoice matching.',
  },
  {
    icon: Truck,
    title: 'Sales Orders',
    description: 'Order allocation, pick-pack-dispatch, courier tracking and FBR-ready invoicing.',
    highlight: true,
  },
]

const OWNER_BENEFITS = [
  'Role-based permissions for accountants, purchase officers, sales teams and suppliers.',
  'Live stock valuation, cost of goods sold and audit-ready transaction history.',
  'A separate Sandbox for staff training before anyone touches live data.',
]

const MANAGER_BENEFITS = [
  'Guided bin put-away, barcode-checked picking and stock count reconciliation.',
  'Quick transfer requests between branches with in-transit tracking.',
  'Clear daily task lists for receiving, picking and dispatch staff.',
]

const SAMPLE_MOVEMENTS = [
  { sku: 'SKU-4402-GHEE-5L', note: 'Received on PO-2026-0184', change: '+240 units', isIncoming: true },
  { sku: 'SKU-1180-RICE-25KG', note: 'Dispatched on SO-2026-4412', change: '-85 units', isIncoming: false },
]

export function LandingPage() {
  const navigate = useNavigate()
  const { selectEnvironment } = useEnvironment()

  /** "Explore Sandbox Demo": choose Sandbox for the user and open the company login. */
  function handleExploreSandbox() {
    selectEnvironment('sandbox')
    navigate(PATHS.companyLogin)
  }

  return (
    <div className="flex min-h-screen flex-col">
      {/* ---------- Top navigation ---------- */}
      <header className="sticky top-0 z-30 border-b border-outline-variant bg-surface">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-8">
          <Logo showTagline />
          <nav className="hidden items-center gap-8 md:flex" aria-label="Page sections">
            <a href="#features" className="text-label-lg text-on-surface-variant hover:text-primary">
              Capabilities
            </a>
            <a href="#roles" className="text-label-lg text-on-surface-variant hover:text-primary">
              Built for Teams
            </a>
            <a href="#environments" className="text-label-lg text-on-surface-variant hover:text-primary">
              Environments
            </a>
          </nav>
          <div className="flex items-center gap-3">
            <ButtonLink to={PATHS.environment} variant="secondary" className="px-4 sm:px-6">
              Log In
            </ButtonLink>
            <ButtonLink
              to={PATHS.registerProfile}
              className="hidden px-4 sm:inline-flex sm:px-6"
              rightIcon={<ArrowRight className="size-4" aria-hidden="true" />}
            >
              Get Started
            </ButtonLink>
          </div>
        </div>
      </header>

      <main className="flex-1">
        {/* ---------- Hero ---------- */}
        <section className="border-b border-outline-variant bg-surface">
          <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-8 px-4 py-12 sm:px-8 lg:grid-cols-12">
            <div className="flex flex-col gap-6 lg:col-span-7">
              <span className="inline-flex items-center gap-2 self-start rounded-full border border-outline-variant bg-surface-container px-4 py-1 text-label-md text-primary">
                <span className="size-2 rounded-full bg-safety-orange" aria-hidden="true" />
                Multi-Tenant Inventory &amp; Warehouse Platform
              </span>
              <h1 className="font-display text-display-sm text-balance text-on-surface sm:text-display-lg">
                Operational control for every SKU, bin, and branch.
              </h1>
              <p className="max-w-prose text-body-lg text-on-surface-variant">
                StockPulse gives distributors, wholesalers, retailers and manufacturers in Pakistan one live ledger for
                stock, purchasing, sales and warehouse work, kept separate for every company and environment.
              </p>
              <div className="flex flex-wrap items-center gap-4">
                <ButtonLink to={PATHS.registerProfile} size="lg" rightIcon={<ArrowRight className="size-4" aria-hidden="true" />}>
                  Register Your Company
                </ButtonLink>
                <Button
                  variant="secondary"
                  size="lg"
                  onClick={handleExploreSandbox}
                  leftIcon={<FlaskConical className="size-4 text-safety-orange" aria-hidden="true" />}
                >
                  Explore Sandbox Demo
                </Button>
              </div>
              <div className="flex flex-wrap items-center gap-6 text-body-sm text-on-surface-variant">
                <span className="flex items-center gap-2">
                  <ShieldCheck className="size-4 text-primary" aria-hidden="true" />
                  Strict company &amp; Sandbox isolation
                </span>
                <span className="flex items-center gap-2">
                  <Users className="size-4 text-primary" aria-hidden="true" />9 role-based access profiles
                </span>
              </div>
            </div>

            {/* Sample "live snapshot" card */}
            <div className="lg:col-span-5">
              <Card padding="md" className="flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-outline-variant pb-4">
                  <span className="flex items-center gap-2 text-label-lg text-on-surface">
                    <span className="size-2.5 rounded-full bg-success" aria-hidden="true" />
                    Al-Noor Distributors
                  </span>
                  <span className="rounded-full bg-surface-container px-2 py-1 font-mono text-mono-sm text-primary">
                    PRODUCTION
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-1 rounded-md border border-outline-variant p-4">
                    <span className="text-label-md text-on-surface-variant">Active SKUs</span>
                    <span className="font-display text-headline-md tabular-nums">12,480</span>
                    <span className="text-body-sm text-success">99.4% bin accuracy</span>
                  </div>
                  <div className="flex flex-col gap-1 rounded-md border border-outline-variant p-4">
                    <span className="text-label-md text-on-surface-variant">Open Purchase Orders</span>
                    <span className="font-display text-headline-md tabular-nums">38</span>
                    <span className="text-body-sm text-on-surface-variant">4 warehouses</span>
                  </div>
                </div>
                <div className="flex flex-col gap-2 rounded-md border border-outline-variant p-4">
                  <div className="flex items-center justify-between">
                    <span className="text-label-md text-on-surface">Recent Stock Movements</span>
                    <span className="font-mono text-mono-sm text-on-surface-variant">WH-LHE-01</span>
                  </div>
                  <ul className="divide-y divide-outline-variant">
                    {SAMPLE_MOVEMENTS.map((movement) => (
                      <li key={movement.sku} className="flex items-center justify-between gap-2 py-2">
                        <span className="flex flex-col">
                          <span className="font-mono text-mono-sm text-on-surface">{movement.sku}</span>
                          <span className="text-body-sm text-on-surface-variant">{movement.note}</span>
                        </span>
                        <span
                          className={`rounded-full px-2 py-1 text-label-sm tabular-nums ${
                            movement.isIncoming
                              ? 'bg-success-container text-on-success-container'
                              : 'bg-secondary-container text-on-secondary-container'
                          }`}
                        >
                          {movement.change}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </Card>
            </div>
          </div>
        </section>

        {/* ---------- Features ---------- */}
        <section id="features" className="mx-auto max-w-7xl scroll-mt-20 px-4 py-12 sm:px-8">
          <div className="mb-8 flex max-w-2xl flex-col gap-2">
            <h2 className="font-display text-headline-lg text-on-surface">Core operational modules</h2>
            <p className="text-body-md text-on-surface-variant">
              Everything needed to track stock from the supplier's purchase order to the customer's delivery, across
              every branch.
            </p>
          </div>
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-5">
            {FEATURES.map(({ icon: Icon, title, description, highlight }) => (
              <Card key={title} padding="md" className="flex h-full flex-col gap-4">
                <span
                  className={`flex size-10 items-center justify-center rounded-md ${
                    highlight ? 'bg-secondary-container text-secondary' : 'bg-surface-container text-primary'
                  }`}
                >
                  <Icon className="size-5" aria-hidden="true" />
                </span>
                <h3 className="font-display text-title-md text-on-surface">{title}</h3>
                <p className="text-body-sm text-on-surface-variant">{description}</p>
              </Card>
            ))}
          </div>
        </section>

        {/* ---------- Benefits by role ---------- */}
        <section id="roles" className="mx-auto max-w-7xl scroll-mt-20 px-4 pb-12 sm:px-8">
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <BenefitCard
              icon={Building2}
              title="For Company Owners & Admins"
              description="See finances and operations across every branch without reconciling spreadsheets by hand."
              benefits={OWNER_BENEFITS}
            />
            <BenefitCard
              icon={ScanBarcode}
              title="For Warehouse & Branch Managers"
              description="Avoid stock-outs, wrong picks and dock bottlenecks with structured receiving and dispatch queues."
              benefits={MANAGER_BENEFITS}
              accent
            />
          </div>
        </section>
      </main>

      {/* ---------- Footer ---------- */}
      <footer id="environments" className="border-t border-outline-variant bg-surface py-6">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-4 sm:px-8">
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-label-md text-on-surface">StockPulse Enterprise</span>
            <span className="text-body-sm text-on-surface-variant">Multi-Tenant Inventory &amp; Warehouse Management</span>
          </div>
          <div className="flex flex-wrap items-center gap-6 text-body-sm text-on-surface-variant">
            <span>Sandbox &amp; Production environments</span>
            <span>FBR-ready invoicing</span>
            <ButtonLink to={PATHS.environment} variant="ghost" size="sm">
              Select Environment
            </ButtonLink>
          </div>
        </div>
      </footer>
    </div>
  )
}

/** One of the two "For ..." cards in the benefits section. */
function BenefitCard({
  icon: Icon,
  title,
  description,
  benefits,
  accent = false,
}: {
  icon: LucideIcon
  title: string
  description: string
  benefits: string[]
  accent?: boolean
}) {
  return (
    <Card className="flex h-full flex-col gap-4">
      <div className="flex items-center gap-2">
        <span
          className={`flex size-9 items-center justify-center rounded-md ${
            accent ? 'bg-secondary-container text-secondary' : 'bg-surface-container text-primary'
          }`}
        >
          <Icon className="size-5" aria-hidden="true" />
        </span>
        <h3 className="font-display text-headline-sm text-on-surface">{title}</h3>
      </div>
      <p className="text-body-md text-on-surface-variant">{description}</p>
      <ul className="flex flex-col gap-2">
        {benefits.map((benefit) => (
          <li key={benefit} className="flex items-start gap-2 text-body-md text-on-surface">
            <Check className="mt-1 size-4 shrink-0 text-success" aria-hidden="true" />
            {benefit}
          </li>
        ))}
      </ul>
    </Card>
  )
}
