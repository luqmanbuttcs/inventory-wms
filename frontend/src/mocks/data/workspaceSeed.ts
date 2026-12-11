import { PATHS, companyPaths } from '@/routes/paths'
import type { Company } from '@/types/company'
import type { AppNotification } from '@/types/common'
import { fullCompanyAccessMatrix } from '@/types/permissions'
import type {
  Bin,
  BinType,
  Brand,
  Category,
  CompanyActivity,
  CompanyBranding,
  CompanyRole,
  CompanyStaff,
  DocumentSettings,
  Facility,
  FacilityType,
  GeneralSettings,
  InventorySnapshot,
  BusinessRules,
  Rack,
  TaxRule,
  UnitOfMeasure,
  Zone,
  ZoneType,
} from '@/types/workspace'
import { hashOf } from '../mockServer'
import type { WorkspaceData } from '../workspaceStore'
import { cityCode, STAFF_NAMES } from './companies'

/**
 * Builds a complete, realistic company workspace from a company record.
 *
 * Every company gets the same kind of set-up (warehouses with zones and bins,
 * branches, units, categories, taxes, staff, roles), sized by its own numbers
 * (warehouses, branches, staff, products). Numbers come from hashOf() instead of
 * Math.random(), so the data is the same every time.
 */

// ─── small helpers ──────────────────────────────────────────────────────────

/** A stable whole number between min and max for this key. */
function pick(key: string, min: number, max: number): number {
  return min + (hashOf(key) % (max - min + 1))
}

function minutesAgo(minutes: number): string {
  return new Date(Date.now() - minutes * 60_000).toISOString()
}

const pad = (value: number, length = 2) => String(value).padStart(length, '0')

// ─── roles ──────────────────────────────────────────────────────────────────

export const COMPANY_ADMIN_ROLE_ID = 'role-company-admin'

function buildRoles(): CompanyRole[] {
  return [
    {
      id: COMPANY_ADMIN_ROLE_ID,
      name: 'Company Admin',
      description: 'Full control of the company workspace, settings and staff.',
      isSystem: true,
      warehouseScope: 'all',
      permissions: fullCompanyAccessMatrix(),
    },
    {
      id: 'role-warehouse-manager',
      name: 'Warehouse Manager',
      description: 'Runs day-to-day warehouse operations, stock and locations.',
      isSystem: false,
      warehouseScope: 'assigned',
      permissions: {
        products: ['view', 'export'],
        inventory: ['view', 'create', 'update', 'approve', 'export'],
        warehouses: ['view', 'create', 'update', 'export'],
        purchasing: ['view', 'create', 'approve'],
        sales: ['view', 'approve'],
        reports: ['view', 'export'],
        staff: ['view'],
      },
    },
    {
      id: 'role-purchase-officer',
      name: 'Purchase Officer',
      description: 'Manages suppliers, purchase orders and incoming deliveries.',
      isSystem: false,
      warehouseScope: 'all',
      permissions: {
        products: ['view', 'create', 'update'],
        inventory: ['view'],
        purchasing: ['view', 'create', 'update', 'export'],
        finance: ['view'],
        reports: ['view'],
      },
    },
    {
      id: 'role-sales-officer',
      name: 'Sales Officer',
      description: 'Handles customers, sales orders and deliveries.',
      isSystem: false,
      warehouseScope: 'assigned',
      permissions: {
        products: ['view'],
        inventory: ['view'],
        sales: ['view', 'create', 'update', 'export'],
        reports: ['view'],
      },
    },
    {
      id: 'role-warehouse-staff',
      name: 'Warehouse Staff',
      description: 'Receives, puts away, picks and packs stock.',
      isSystem: false,
      warehouseScope: 'assigned',
      permissions: {
        products: ['view'],
        inventory: ['view', 'create'],
        warehouses: ['view'],
        purchasing: ['view'],
        sales: ['view'],
      },
    },
    {
      id: 'role-accountant',
      name: 'Accountant',
      description: 'Costing, stock valuation, tax and financial reports.',
      isSystem: false,
      warehouseScope: 'all',
      permissions: {
        products: ['view'],
        inventory: ['view', 'export'],
        purchasing: ['view', 'approve', 'export'],
        sales: ['view', 'export'],
        finance: ['view', 'create', 'update', 'approve', 'export'],
        reports: ['view', 'export'],
      },
    },
  ]
}

// ─── facilities ─────────────────────────────────────────────────────────────

/** Well-known areas per city, used to name branches. */
const BRANCH_AREAS: Record<string, string[]> = {
  Lahore: ['Johar Town', 'DHA Phase 5', 'Model Town', 'Shahdara', 'Township'],
  Karachi: ['Saddar', 'Gulshan-e-Iqbal', 'Korangi', 'North Nazimabad', 'Clifton'],
  Islamabad: ['Blue Area', 'G-9 Markaz', 'I-8 Markaz', 'F-10 Markaz'],
  Rawalpindi: ['Saddar', 'Satellite Town', 'Bahria Town'],
  Faisalabad: ['D Ground', 'Jinnah Colony', 'Madina Town'],
  Gujranwala: ['Satellite Town', 'GT Road', 'Peoples Colony'],
  Sheikhupura: ['Lahore Road', 'Jandiala Road'],
  Multan: ['Cantt', 'Gulgasht Colony', 'Bosan Road'],
  Peshawar: ['University Road', 'Hayatabad', 'Saddar'],
  Quetta: ['Jinnah Road', 'Satellite Town'],
  Hyderabad: ['Latifabad', 'Qasimabad'],
  Sialkot: ['Cantt', 'Paris Road'],
}

const WAREHOUSE_STREETS = ['Plot 42, Sundar Industrial Estate', 'Plot 17, Small Industrial Estate', 'Plot 8-B, Industrial Area', 'Godown 3, Grain Market Road']

const CATEGORY_SEED: Array<{ code: string; name: string; description: string; brands: string[]; weight: number }> = [
  { code: 'TEA', name: 'Tea & Beverages', description: 'Loose tea, tea bags, juices and soft drinks.', brands: ['Tapal', 'Lipton', 'Nestlé'], weight: 18 },
  { code: 'OIL', name: 'Cooking Oil & Ghee', description: 'Banaspati ghee and cooking oils in tins and pouches.', brands: ['Dalda', 'Habib'], weight: 22 },
  { code: 'SPC', name: 'Spices & Recipe Mixes', description: 'Recipe masalas, whole and ground spices.', brands: ['Shan', 'National'], weight: 10 },
  { code: 'DRY', name: 'Dairy & Milk', description: 'UHT milk, tea whiteners and cream.', brands: ["Olper's", 'Nestlé'], weight: 16 },
  { code: 'HOM', name: 'Home Care', description: 'Detergents, dishwash and surface cleaners.', brands: ['Surf Excel', 'Ariel', 'Vim'], weight: 12 },
  { code: 'PER', name: 'Personal Care', description: 'Soaps, shampoos and oral care.', brands: ['Lifebuoy', 'Sunsilk', 'Colgate'], weight: 9 },
  { code: 'BIS', name: 'Biscuits & Snacks', description: 'Biscuits, cakes and packaged snacks.', brands: ['Peek Freans', 'Sooper', 'Lays'], weight: 8 },
  { code: 'RIC', name: 'Rice, Flour & Pulses', description: 'Basmati rice, atta and daal in bulk bags.', brands: ['Guard', 'Sunridge'], weight: 5 },
]

/** All-zero stock figures, for a new or closed facility. */
export function emptySnapshot(): InventorySnapshot {
  return {
    stockValue: 0,
    stockValueLastMonth: 0,
    skuCount: 0,
    lowStockCount: 0,
    outOfStockCount: 0,
    pendingPurchaseOrders: 0,
    pendingPurchaseValue: 0,
    salesOrdersToFulfil: 0,
    readyToPack: 0,
    openPicks: 0,
    receivedTodayUnits: 0,
    receivedTodayGrns: 0,
    turnover: 0,
    turnoverLastYear: 0,
    stockByCategory: {},
  }
}

/** Seed stock figures for one facility, scaled by facility type and company size. */
function buildSnapshot(key: string, type: FacilityType, companyScale: number, skuCount: number, categories: Category[]): InventorySnapshot {
  const isWarehouse = type.endsWith('warehouse') || type === 'cold_storage'
  const base = type === 'primary_warehouse' ? 60_000_000 : isWarehouse ? 18_000_000 : 2_500_000
  const stockValue = Math.round((base * companyScale * pick(`${key}-v`, 80, 140)) / 100 / 1000) * 1000
  const totalWeight = CATEGORY_SEED.reduce((sum, item) => sum + item.weight, 0)
  const stockByCategory: Record<string, number> = {}
  categories.forEach((category, index) => {
    stockByCategory[category.id] = Math.round((stockValue * CATEGORY_SEED[index].weight) / totalWeight)
  })
  const salesOrders = isWarehouse ? pick(`${key}-so`, 8, 34) : pick(`${key}-so`, 2, 9)
  const turnover = pick(`${key}-t`, 42, 86) / 10

  return {
    stockValue,
    stockValueLastMonth: Math.round((stockValue * pick(`${key}-lm`, 93, 104)) / 100),
    skuCount,
    lowStockCount: isWarehouse ? pick(`${key}-low`, 9, 38) : pick(`${key}-low`, 2, 9),
    outOfStockCount: isWarehouse ? pick(`${key}-out`, 1, 8) : pick(`${key}-out`, 0, 3),
    pendingPurchaseOrders: isWarehouse ? pick(`${key}-po`, 2, 9) : 0,
    pendingPurchaseValue: isWarehouse ? pick(`${key}-pov`, 4, 32) * 100_000 * Math.max(companyScale, 0.3) : 0,
    salesOrdersToFulfil: salesOrders,
    readyToPack: Math.round(salesOrders * pick(`${key}-rp`, 25, 55) / 100),
    openPicks: isWarehouse ? pick(`${key}-pk`, 4, 21) : pick(`${key}-pk`, 0, 4),
    receivedTodayUnits: isWarehouse ? pick(`${key}-ru`, 12, 140) * 10 : 0,
    receivedTodayGrns: isWarehouse ? pick(`${key}-rg`, 1, 6) : 0,
    turnover,
    turnoverLastYear: Math.round((turnover - pick(`${key}-ty`, 0, 9) / 10 + 0.3) * 10) / 10,
    stockByCategory,
  }
}

// ─── storage locations ──────────────────────────────────────────────────────

interface ZonePlan {
  code: string
  name: string
  type: ZoneType
  racks: number
  binsPerRack: number
  levels: number
  binType: BinType
  capacity: number
}

const PRIMARY_ZONES: ZonePlan[] = [
  { code: 'A', name: 'Ambient Racking', type: 'ambient', racks: 4, binsPerRack: 6, levels: 4, binType: 'storage', capacity: 120 },
  { code: 'B', name: 'Bulk Floor Storage', type: 'bulk', racks: 3, binsPerRack: 4, levels: 1, binType: 'bulk', capacity: 400 },
  { code: 'C', name: 'Cold Room (2–8°C)', type: 'cold', racks: 2, binsPerRack: 5, levels: 3, binType: 'storage', capacity: 80 },
  { code: 'R', name: 'Receiving Dock', type: 'receiving', racks: 1, binsPerRack: 4, levels: 1, binType: 'receiving', capacity: 250 },
  { code: 'D', name: 'Dispatch Staging', type: 'dispatch', racks: 1, binsPerRack: 4, levels: 1, binType: 'staging', capacity: 250 },
  { code: 'Q', name: 'Quarantine & Returns', type: 'quarantine', racks: 1, binsPerRack: 3, levels: 2, binType: 'quarantine', capacity: 60 },
]
const REGIONAL_ZONES = PRIMARY_ZONES.filter((zone) => ['A', 'B', 'R', 'D'].includes(zone.code))

function buildLocations(warehouse: Facility) {
  const zones: Zone[] = []
  const racks: Rack[] = []
  const bins: Bin[] = []
  const plans = warehouse.type === 'primary_warehouse' ? PRIMARY_ZONES : REGIONAL_ZONES

  for (const plan of plans) {
    const zone: Zone = { id: `${warehouse.id}-z${plan.code}`, warehouseId: warehouse.id, code: plan.code, name: plan.name, type: plan.type, isActive: true }
    zones.push(zone)
    for (let r = 1; r <= plan.racks; r++) {
      const rack: Rack = { id: `${zone.id}-r${pad(r)}`, warehouseId: warehouse.id, zoneId: zone.id, code: `R${pad(r)}`, levels: plan.levels }
      racks.push(rack)
      for (let b = 1; b <= plan.binsPerRack; b++) {
        const code = `${zone.code}-${rack.code}-B${pad(b)}`
        // The first two bins of each ambient rack are pick faces.
        const type: BinType = plan.type === 'ambient' && b <= 2 ? 'picking' : plan.binType
        const fullPercent = warehouse.status === 'active' ? pick(`${warehouse.id}-${code}`, 25, 98) : 0
        bins.push({
          id: `${rack.id}-b${pad(b)}`,
          warehouseId: warehouse.id,
          zoneId: zone.id,
          rackId: rack.id,
          code,
          type,
          capacityUnits: plan.capacity,
          usedUnits: Math.round((plan.capacity * fullPercent) / 100),
          isActive: true,
        })
      }
    }
  }
  return { zones, racks, bins }
}

// ─── settings ───────────────────────────────────────────────────────────────

function buildUnits(): UnitOfMeasure[] {
  return [
    { id: 'uom-pcs', code: 'PCS', name: 'Piece', kind: 'count', referenceUnitId: null, factor: 1, decimals: 0, isActive: true },
    { id: 'uom-dzn', code: 'DZN', name: 'Dozen', kind: 'count', referenceUnitId: 'uom-pcs', factor: 12, decimals: 0, isActive: true },
    { id: 'uom-ctn', code: 'CTN', name: 'Carton', kind: 'count', referenceUnitId: 'uom-pcs', factor: 24, decimals: 0, isActive: true },
    { id: 'uom-plt', code: 'PLT', name: 'Pallet', kind: 'count', referenceUnitId: 'uom-ctn', factor: 40, decimals: 0, isActive: true },
    { id: 'uom-kg', code: 'KG', name: 'Kilogram', kind: 'weight', referenceUnitId: null, factor: 1, decimals: 3, isActive: true },
    { id: 'uom-g', code: 'G', name: 'Gram', kind: 'weight', referenceUnitId: 'uom-kg', factor: 0.001, decimals: 0, isActive: true },
    { id: 'uom-maund', code: 'MND', name: 'Maund (Mann)', kind: 'weight', referenceUnitId: 'uom-kg', factor: 40, decimals: 2, isActive: true },
    { id: 'uom-bag', code: 'BAG', name: 'Bag (25 kg)', kind: 'weight', referenceUnitId: 'uom-kg', factor: 25, decimals: 0, isActive: true },
    { id: 'uom-l', code: 'L', name: 'Litre', kind: 'volume', referenceUnitId: null, factor: 1, decimals: 2, isActive: true },
    { id: 'uom-ml', code: 'ML', name: 'Millilitre', kind: 'volume', referenceUnitId: 'uom-l', factor: 0.001, decimals: 0, isActive: true },
  ]
}

function buildCatalog(company: Company) {
  const brands: Brand[] = []
  const categories: Category[] = []
  const totalWeight = CATEGORY_SEED.reduce((sum, item) => sum + item.weight, 0)

  for (const seed of CATEGORY_SEED) {
    const brandIds = seed.brands.map((name) => {
      const id = `brand-${name.toLowerCase().replace(/[^a-z]/g, '')}`
      if (!brands.some((brand) => brand.id === id)) brands.push({ id, name, isActive: true })
      return id
    })
    categories.push({
      id: `cat-${seed.code.toLowerCase()}`,
      code: seed.code,
      name: seed.name,
      description: seed.description,
      brandIds,
      productCount: Math.round((company.productCount * seed.weight) / totalWeight),
      isActive: true,
    })
  }
  return { brands, categories }
}

function buildTaxes(): TaxRule[] {
  return [
    { id: 'tax-gst-18', code: 'GST-18', name: 'Sales Tax – Standard Rate', kind: 'sales_tax', rate: 18, description: 'Standard GST on taxable goods (Sales Tax Act 1990).', isDefault: true, isActive: true },
    { id: 'tax-gst-rp', code: 'GST-RP', name: 'Sales Tax on Retail Price', kind: 'sales_tax', rate: 18, description: 'Third Schedule items taxed on the printed retail price.', isDefault: false, isActive: true },
    { id: 'tax-ft-4', code: 'FT-4', name: 'Further Tax – Unregistered Buyer', kind: 'further_tax', rate: 4, description: 'Added on supplies to buyers without an STRN.', isDefault: false, isActive: true },
    { id: 'tax-exempt', code: 'EXEMPT', name: 'Exempt Supply', kind: 'exempt', rate: 0, description: 'Sixth Schedule exempt goods.', isDefault: false, isActive: true },
  ]
}

const GENERAL_SETTINGS: GeneralSettings = { currency: 'PKR', rounding: 'whole', pricingMode: 'exclusive', fiscalYearStartMonth: 7 }

function buildRules(company: Company): BusinessRules {
  const key = company.id
  return {
    numbering: [
      { documentType: 'purchase_order', pattern: 'PO-{YYYY}-{0000}', nextSequence: pick(`${key}-po`, 120, 980), resetEvery: 'yearly' },
      { documentType: 'goods_receipt', pattern: 'GRN-{YY}{MM}-{000}', nextSequence: pick(`${key}-grn`, 20, 140), resetEvery: 'monthly' },
      { documentType: 'sales_order', pattern: 'SO-{YYYY}-{00000}', nextSequence: pick(`${key}-so`, 1200, 9800), resetEvery: 'yearly' },
      { documentType: 'sales_invoice', pattern: 'INV-{YYYY}-{00000}', nextSequence: pick(`${key}-inv`, 1100, 9600), resetEvery: 'yearly' },
      { documentType: 'delivery_note', pattern: 'DN-{YYYY}-{0000}', nextSequence: pick(`${key}-dn`, 300, 4000), resetEvery: 'yearly' },
      { documentType: 'stock_adjustment', pattern: 'ADJ-{YYYY}-{000}', nextSequence: pick(`${key}-adj`, 10, 90), resetEvery: 'yearly' },
      { documentType: 'stock_transfer', pattern: 'TRF-{YYYY}-{000}', nextSequence: pick(`${key}-trf`, 10, 200), resetEvery: 'yearly' },
    ],
    inventory: { costingMethod: 'fifo', negativeStockPolicy: 'block', safetyStockPercent: 15, defaultLeadTimeDays: 7, reorderReviewDays: 7 },
    approvals: {
      purchaseOfficerLimit: 250_000,
      warehouseManagerLimit: 1_500_000,
      adjustmentAutoApproveLimit: 25_000,
      salesDiscountApprovalPercent: 10,
      requireTransferApproval: true,
    },
  }
}

function buildDocumentSettings(): DocumentSettings {
  const template = (documentType: DocumentSettings['templates'][number]['documentType'], terms: string, footerNote: string) => ({
    documentType,
    layout: 'standard' as const,
    paperSize: 'A4' as const,
    showLogo: true,
    showTaxNumbers: true,
    showSignature: documentType !== 'goods_receipt',
    terms,
    footerNote,
  })
  return {
    templates: [
      template('purchase_order', 'Deliver within the agreed lead time. Prices include all charges unless stated.', 'Please quote the PO number on your delivery challan and invoice.'),
      template('sales_invoice', 'Payment due within 15 days. Goods once sold are returnable only as per our returns policy.', 'Thank you for your business.'),
      template('delivery_note', 'Check goods on delivery; report shortages within 24 hours.', 'Receiver signature and stamp required.'),
      template('goods_receipt', '', 'Internal document – received and checked by the warehouse team.'),
    ],
    barcode: { symbology: 'CODE128', labelSize: '50x25', showProductName: true, showPrice: false },
    alerts: { lowStockTrigger: 'at_reorder_point', expiryWarningDays: 30, autoQuarantineExpired: true },
    notifications: [
      { event: 'critical_stockout', email: true, inApp: true, sms: true },
      { event: 'po_approval', email: true, inApp: true, sms: false },
      { event: 'low_stock', email: false, inApp: true, sms: false },
      { event: 'expiry_warning', email: true, inApp: true, sms: false },
      { event: 'daily_digest', email: true, inApp: false, sms: false },
      { event: 'supplier_overdue', email: true, inApp: true, sms: false },
      { event: 'customer_payment_due', email: true, inApp: false, sms: true },
    ],
    reminders: { supplierOverdueEveryHours: 24, customerPaymentDaysBefore: 3, dailyDigestTime: '08:00' },
  }
}

// ─── staff ──────────────────────────────────────────────────────────────────

const OTHER_ROLES = ['role-purchase-officer', 'role-sales-officer', 'role-warehouse-staff', 'role-warehouse-staff', 'role-accountant', 'role-sales-officer']

function buildStaff(company: Company, facilities: Facility[]): CompanyStaff[] {
  const domain = company.email.split('@')[1]
  const warehouses = facilities.filter((facility) => facility.kind === 'warehouse')
  const lastLogin = company.status === 'pending' ? null : '2026-12-11T19:30:00+05:00'

  const owner: CompanyStaff = {
    id: `${company.id}-stf-01`,
    fullName: company.owner.fullName,
    email: company.owner.email,
    phone: company.phone,
    roleId: COMPANY_ADMIN_ROLE_ID,
    facilityIds: [],
    status: 'active',
    isOwner: true,
    invitedAt: company.registeredAt,
    lastLoginAt: lastLogin,
  }

  // Different starting name per company so lists don't all look the same.
  const offset = Number(company.code.replace(/\D/g, '')) % STAFF_NAMES.length
  const others = Array.from({ length: Math.max(company.staffCount - 1, 0) }, (_, index): CompanyStaff => {
    const fullName = STAFF_NAMES[(offset + index) % STAFF_NAMES.length]
    // One warehouse manager per warehouse first, then a mix of the other roles.
    const isManager = index < warehouses.length
    const roleId = isManager ? 'role-warehouse-manager' : OTHER_ROLES[index % OTHER_ROLES.length]
    const facility = isManager ? warehouses[index] : warehouses[index % Math.max(warehouses.length, 1)]
    const worksEverywhere = roleId === 'role-purchase-officer' || roleId === 'role-accountant'
    const status = index % 9 === 8 ? 'deactivated' : index % 7 === 6 ? 'invited' : 'active'
    return {
      id: `${company.id}-stf-${pad(index + 2)}`,
      fullName,
      email: `${fullName.toLowerCase().replace(/\s+/g, '.')}@${domain}`,
      phone: `+92 3${pick(`${company.id}-${index}-p1`, 0, 4)}${pick(`${company.id}-${index}-p2`, 0, 9)} ${pick(`${company.id}-${index}-p3`, 1000000, 9999999)}`,
      roleId,
      facilityIds: worksEverywhere || !facility ? [] : [facility.id],
      status,
      isOwner: false,
      invitedAt: '2025-03-01T10:00:00+05:00',
      lastLoginAt: status === 'active' && lastLogin ? `2026-12-${pad(11 - (index % 9))}T1${index % 9}:15:00+05:00` : null,
    }
  })
  return [owner, ...others]
}

// ─── activity and notifications ─────────────────────────────────────────────

function buildActivity(facilities: Facility[], staff: CompanyStaff[]): CompanyActivity[] {
  const warehouses = facilities.filter((facility) => facility.kind === 'warehouse')
  const branches = facilities.filter((facility) => facility.kind === 'branch')
  if (warehouses.length === 0) return []
  const name = (index: number) => staff[(index % Math.max(staff.length - 1, 1)) + 1]?.fullName ?? staff[0].fullName
  const wh = (index: number) => warehouses[index % warehouses.length]
  const events: Array<Omit<CompanyActivity, 'id' | 'createdAt'> & { minutes: number }> = [
    { minutes: 18, kind: 'inventory', message: `GRN-2612-104 posted at ${wh(0).code}: 240 cartons of Tapal Danedar received`, actor: name(0), facilityId: wh(0).id },
    { minutes: 45, kind: 'inventory', message: `Dalda Cooking Oil 5L fell below its reorder point at ${wh(0).code} (18 left)`, actor: 'Auto-reorder', facilityId: wh(0).id },
    { minutes: 120, kind: 'sales', message: `Sales order SO-2026-04412 dispatched from ${wh(1).code}`, actor: name(2), facilityId: wh(1).id },
    { minutes: 180, kind: 'purchasing', message: 'PO-2026-0891 (Rs 1,420,000) approved', actor: staff[0].fullName, facilityId: wh(0).id },
    { minutes: 300, kind: 'inventory', message: `Cycle count completed for zone A at ${wh(2).code}: 3 variances adjusted`, actor: name(4), facilityId: wh(2).id },
    { minutes: 460, kind: 'staff', message: `${name(5)} accepted their invitation`, actor: name(5), facilityId: null },
    { minutes: 900, kind: 'sales', message: `Stock transfer TRF-2026-118 sent to ${branches[0]?.name ?? wh(1).name}`, actor: name(6), facilityId: wh(0).id },
    { minutes: 1500, kind: 'settings', message: 'Default sales tax rate set to GST-18 (18%)', actor: staff[0].fullName, facilityId: null },
  ]
  return events.map(({ minutes, ...event }, index) => ({ ...event, id: `cact-seed-${index}`, createdAt: minutesAgo(minutes) }))
}

function buildNotifications(facilities: Facility[]): AppNotification[] {
  const primary = facilities[0]
  if (!primary) return []
  return [
    { id: 'cntf-1', title: 'Low stock alert', message: `12 products at ${primary.code} are at or below their reorder point.`, createdAt: minutesAgo(40), isRead: false, link: companyPaths.facilityDetails(primary.id) },
    { id: 'cntf-2', title: 'Purchase order awaiting approval', message: 'PO-2026-0893 (Rs 1,850,000) is above the Warehouse Manager limit.', createdAt: minutesAgo(95), isRead: false, link: PATHS.companyRules },
    { id: 'cntf-3', title: 'Batches expiring soon', message: '4 batches of UHT milk expire within 30 days.', createdAt: minutesAgo(260), isRead: false, link: PATHS.companyDocumentSettings },
    { id: 'cntf-4', title: 'Staff invitation accepted', message: 'A new team member has joined your workspace.', createdAt: minutesAgo(470), isRead: true, link: PATHS.companyStaff },
    { id: 'cntf-5', title: 'Bin capacity warning', message: `Zone A at ${primary.code} is above 85% full.`, createdAt: minutesAgo(1440), isRead: true, link: PATHS.companyLocations },
  ]
}

// ─── main builder ───────────────────────────────────────────────────────────

export function buildWorkspace(company: Company): WorkspaceData {
  const { brands, categories } = buildCatalog(company)
  const companyScale = Math.min(Math.max(company.productCount / 12_000, 0.12), 1.4)
  const facilities: Facility[] = []

  // Warehouses come from the company record (the same list the Super Admin sees).
  const warehouseCities = company.warehouses.map((warehouse) => warehouse.city)
  company.warehouses.forEach((warehouse, index) => {
    const id = `${company.id}-fac-w${pad(index + 1)}`
    const type: FacilityType = warehouse.type === 'primary' ? 'primary_warehouse' : 'regional_warehouse'
    const skuShare = type === 'primary_warehouse' ? 0.55 : 0.3
    facilities.push({
      id,
      code: warehouse.code,
      name: warehouse.name,
      kind: 'warehouse',
      type,
      status: warehouse.isActive ? 'active' : 'inactive',
      address: `${WAREHOUSE_STREETS[index % WAREHOUSE_STREETS.length]}, ${warehouse.city}`,
      city: warehouse.city,
      province: company.province,
      phone: company.phone,
      managerId: null,
      openingHours: 'Mon–Sat, 08:00–20:00',
      supplyWarehouseId: null,
      createdAt: company.registeredAt,
      snapshot: warehouse.isActive
        ? buildSnapshot(id, type, companyScale, Math.round(company.productCount * skuShare), categories)
        : emptySnapshot(),
    })
  })

  // Branches: spread over the warehouse cities, each supplied by the warehouse in its city.
  for (let index = 0; index < company.branchCount; index++) {
    const city = warehouseCities[index % Math.max(warehouseCities.length, 1)] ?? company.city
    const areas = BRANCH_AREAS[city] ?? ['City Centre', 'Main Bazaar', 'Saddar']
    const area = areas[Math.floor(index / Math.max(warehouseCities.length, 1)) % areas.length]
    const id = `${company.id}-fac-b${pad(index + 1)}`
    const type: FacilityType = index % 2 === 0 ? 'sales_branch' : 'distribution_branch'
    // The last branch of bigger companies is closed, to show an inactive record.
    const isActive = !(company.branchCount > 3 && index === company.branchCount - 1)
    facilities.push({
      id,
      code: `BR-${cityCode(city)}-${pad(index + 1)}`,
      name: `${area} Branch`,
      kind: 'branch',
      type,
      status: isActive ? 'active' : 'inactive',
      address: `Main Boulevard, ${area}, ${city}`,
      city,
      province: company.province,
      phone: company.phone,
      managerId: null,
      openingHours: 'Mon–Sat, 09:00–21:00',
      supplyWarehouseId: facilities.find((facility) => facility.kind === 'warehouse' && facility.city === city)?.id ?? facilities[0]?.id ?? null,
      createdAt: company.registeredAt,
      snapshot: isActive ? buildSnapshot(id, type, companyScale, Math.round(company.productCount * 0.12), categories) : emptySnapshot(),
    })
  }

  const staff = buildStaff(company, facilities)
  // Each warehouse manager runs the warehouse they are assigned to.
  for (const member of staff) {
    if (member.roleId === 'role-warehouse-manager' && member.facilityIds[0]) {
      const facility = facilities.find((item) => item.id === member.facilityIds[0])
      if (facility && !facility.managerId) facility.managerId = member.id
    }
  }
  // Sales officers manage the branch in their city.
  for (const branch of facilities.filter((facility) => facility.kind === 'branch' && facility.status === 'active')) {
    const officer = staff.find((member) => member.roleId === 'role-sales-officer' && member.status === 'active' && !facilities.some((item) => item.managerId === member.id))
    if (officer) branch.managerId = officer.id
  }

  const locations = facilities
    .filter((facility) => facility.kind === 'warehouse')
    .map(buildLocations)

  const branding: CompanyBranding = {
    tagline: `Trusted distribution across ${company.province}`,
    logoDataUrl: '',
    logoFileName: '',
    salesTaxNumber: `32${company.taxNumber.replace(/\D/g, '').padEnd(11, '0')}`.slice(0, 13),
    accentColor: '#00375e',
    socialLink: '',
  }

  return {
    branding,
    facilities,
    zones: locations.flatMap((item) => item.zones),
    racks: locations.flatMap((item) => item.racks),
    bins: locations.flatMap((item) => item.bins),
    general: { ...GENERAL_SETTINGS },
    units: buildUnits(),
    brands,
    categories,
    taxes: buildTaxes(),
    rules: buildRules(company),
    documents: buildDocumentSettings(),
    roles: buildRoles(),
    staff,
    activity: buildActivity(facilities, staff),
    notifications: buildNotifications(facilities),
  }
}
