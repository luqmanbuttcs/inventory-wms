import type { PermissionMatrix } from './permissions'

/**
 * Company workspace data (Set 03): everything a company sets up for itself.
 *
 * All of it belongs to ONE company. The backend reads the company from the
 * signed-in user's token, so screens never send a company id and can never
 * see another company's data.
 *
 * Later sets reuse these settings: products use units, categories, brands and
 * taxes (Set 04); orders and invoices use numbering, taxes, rounding and
 * approval limits (Sets 06–08); stock uses the costing and negative-stock rules (Set 05).
 */

// ─── Facilities: warehouses and branches ────────────────────────────────────

export type FacilityKind = 'warehouse' | 'branch'
export type FacilityType = 'primary_warehouse' | 'regional_warehouse' | 'cold_storage' | 'sales_branch' | 'distribution_branch'
export type FacilityStatus = 'active' | 'inactive'

/**
 * Stock figures for one facility.
 * Until products and stock movements exist (Sets 04–05) these come from a seed
 * snapshot; after that the backend calculates them from real stock.
 */
export interface InventorySnapshot {
  stockValue: number
  stockValueLastMonth: number
  skuCount: number
  lowStockCount: number
  outOfStockCount: number
  pendingPurchaseOrders: number
  pendingPurchaseValue: number
  salesOrdersToFulfil: number
  readyToPack: number
  openPicks: number
  receivedTodayUnits: number
  receivedTodayGrns: number
  /** Inventory turnover (times per year). */
  turnover: number
  turnoverLastYear: number
  /** Stock value per category id. */
  stockByCategory: Record<string, number>
}

export interface Facility {
  id: string
  /** Short code printed on documents, e.g. "WH-LHE-01" or "BR-FSD-02". */
  code: string
  name: string
  kind: FacilityKind
  type: FacilityType
  status: FacilityStatus
  address: string
  city: string
  province: string
  phone: string
  /** Staff member in charge (null = not assigned yet). */
  managerId: string | null
  openingHours: string
  /** Branches only: the warehouse that supplies stock to this branch. */
  supplyWarehouseId: string | null
  /** ISO date-time. */
  createdAt: string
  snapshot: InventorySnapshot
}

/** A facility plus display fields for lists. */
export interface FacilityRow extends Facility {
  managerName: string | null
  /** Used bin capacity as a percentage, or null when the facility has no bins. */
  capacityUsedPercent: number | null
  zoneCount: number
  binCount: number
}

export interface FacilityListQuery {
  search?: string
  kind?: FacilityKind | ''
  type?: FacilityType | ''
  status?: FacilityStatus | ''
  page: number
  pageSize: number
}

/** Fields sent when adding or editing a facility. */
export interface FacilityInput {
  code: string
  name: string
  kind: FacilityKind
  type: FacilityType
  address: string
  city: string
  province: string
  phone: string
  managerId: string | null
  openingHours: string
  supplyWarehouseId: string | null
}

/** Everything the Warehouse Details screen needs (one call fills all tabs). */
export interface FacilityDetails {
  facility: FacilityRow
  supplyWarehouseName: string | null
  /** Branches supplied by this warehouse. */
  suppliedBranches: Array<{ id: string; code: string; name: string }>
  zones: ZoneUsage[]
  stockByCategory: Array<{ categoryId: string; categoryName: string; value: number }>
  staff: Array<{ id: string; fullName: string; email: string; roleName: string; status: StaffStatus; isManager: boolean }>
  activity: CompanyActivity[]
}

// ─── Storage locations: zones → racks → bins ────────────────────────────────

export type ZoneType = 'ambient' | 'cold' | 'bulk' | 'receiving' | 'dispatch' | 'quarantine'
export type BinType = 'storage' | 'picking' | 'bulk' | 'receiving' | 'staging' | 'quarantine'

export interface Zone {
  id: string
  warehouseId: string
  /** One or two letters, e.g. "A". */
  code: string
  name: string
  type: ZoneType
  isActive: boolean
}

export interface Rack {
  id: string
  warehouseId: string
  zoneId: string
  /** e.g. "R01". */
  code: string
  /** Number of shelf levels. */
  levels: number
}

export interface Bin {
  id: string
  warehouseId: string
  zoneId: string
  rackId: string
  /** Full location code, also used as the barcode: "A-R01-B03". */
  code: string
  type: BinType
  /** How many units fit. */
  capacityUnits: number
  /** Units currently stored (from stock records once Set 05 exists). */
  usedUnits: number
  isActive: boolean
}

/** A zone with its rack/bin counts and how full it is. */
export interface ZoneUsage extends Zone {
  rackCount: number
  binCount: number
  capacityUnits: number
  usedUnits: number
}

/** A rack with its zone code and bin count. */
export interface RackRow extends Rack {
  zoneCode: string
  binCount: number
}

/** A bin with its zone name, for the bins table and printed labels. */
export interface BinRow extends Bin {
  zoneName: string
  warehouseCode: string
}

export interface LocationStructure {
  zones: ZoneUsage[]
  racks: RackRow[]
  totals: { zones: number; racks: number; bins: number; capacityUnits: number; usedUnits: number }
}

export interface BinListQuery {
  warehouseId: string
  search?: string
  zoneId?: string
  type?: BinType | ''
  page: number
  pageSize: number
}

export interface ZoneInput {
  code: string
  name: string
  type: ZoneType
}

export interface RackInput {
  zoneId: string
  code: string
  levels: number
}

export interface BinInput {
  rackId: string
  /** Bin number inside the rack, e.g. 3 -> "B03". */
  binNumber: number
  type: BinType
  capacityUnits: number
}

/** "Bulk create": many racks × many bins in one go. */
export interface BulkBinInput {
  zoneId: string
  /** Racks R{rackFrom}..R{rackTo}; missing racks are created. */
  rackFrom: number
  rackTo: number
  binsPerRack: number
  levels: number
  type: BinType
  capacityUnits: number
}

// ─── Units, categories, brands, taxes ───────────────────────────────────────

export type CurrencyCode = 'PKR' | 'USD' | 'AED'
export type RoundingRule = 'two_decimals' | 'whole' | 'nearest_5'
export type PricingMode = 'exclusive' | 'inclusive'

export interface GeneralSettings {
  currency: CurrencyCode
  rounding: RoundingRule
  /** Are entered selling prices before tax (exclusive) or with tax included? */
  pricingMode: PricingMode
  /** 1–12. Pakistan's fiscal year starts in July (7). */
  fiscalYearStartMonth: number
}

export type UnitKind = 'count' | 'weight' | 'volume' | 'length'

export interface UnitOfMeasure {
  id: string
  /** e.g. "CTN". */
  code: string
  name: string
  kind: UnitKind
  /**
   * The unit this one is defined in: 1 CTN = 12 PCS -> referenceUnitId = PCS, factor = 12.
   * Null for a base unit (factor 1).
   */
  referenceUnitId: string | null
  factor: number
  /** Decimal places allowed in quantities (0 = whole units only). */
  decimals: number
  isActive: boolean
}

export interface UnitInput {
  code: string
  name: string
  kind: UnitKind
  referenceUnitId: string | null
  factor: number
  decimals: number
}

export interface Brand {
  id: string
  name: string
  isActive: boolean
}

export interface Category {
  id: string
  code: string
  name: string
  description: string
  brandIds: string[]
  /** Number of products in this category (from the product catalogue once Set 04 exists). */
  productCount: number
  isActive: boolean
}

export interface CategoryInput {
  code: string
  name: string
  description: string
  brandIds: string[]
}

export type TaxKind = 'sales_tax' | 'further_tax' | 'exempt'

export interface TaxRule {
  id: string
  code: string
  name: string
  kind: TaxKind
  /** Percentage, e.g. 18 for 18%. */
  rate: number
  description: string
  /** The rate new products get unless another is chosen. */
  isDefault: boolean
  isActive: boolean
}

export interface TaxRuleInput {
  code: string
  name: string
  kind: TaxKind
  rate: number
  description: string
}

/** Everything on the "Units, Categories & Tax" screen. */
export interface CatalogSettings {
  general: GeneralSettings
  units: UnitOfMeasure[]
  brands: Brand[]
  categories: Category[]
  taxes: TaxRule[]
}

// ─── Numbering, costing and approval rules ──────────────────────────────────

export type DocumentType =
  | 'purchase_order'
  | 'goods_receipt'
  | 'sales_order'
  | 'sales_invoice'
  | 'delivery_note'
  | 'stock_adjustment'
  | 'stock_transfer'

export type SequenceReset = 'never' | 'yearly' | 'monthly'

export interface NumberingSeries {
  documentType: DocumentType
  /** Tokens: {YYYY} {YY} {MM} and a run of zeros for the counter, e.g. "PO-{YYYY}-{0000}". */
  pattern: string
  nextSequence: number
  resetEvery: SequenceReset
}

export type CostingMethod = 'fifo' | 'weighted_average'
export type NegativeStockPolicy = 'block' | 'warn' | 'allow'

export interface InventoryRules {
  costingMethod: CostingMethod
  negativeStockPolicy: NegativeStockPolicy
  /** Extra stock kept above expected demand during the lead time (%). */
  safetyStockPercent: number
  defaultLeadTimeDays: number
  /** How often reorder suggestions are reviewed (days). */
  reorderReviewDays: number
}

export interface ApprovalRules {
  /** POs up to this amount can be approved by a Purchase Officer. */
  purchaseOfficerLimit: number
  /** POs up to this amount can be approved by a Warehouse Manager; above it, a Company Admin. */
  warehouseManagerLimit: number
  /** Stock adjustments below this value are approved automatically. */
  adjustmentAutoApproveLimit: number
  /** Sales discounts above this percentage need approval. */
  salesDiscountApprovalPercent: number
  requireTransferApproval: boolean
}

export interface BusinessRules {
  numbering: NumberingSeries[]
  inventory: InventoryRules
  approvals: ApprovalRules
}

// ─── Documents and notifications ────────────────────────────────────────────

export type TemplateDocumentType = 'purchase_order' | 'sales_invoice' | 'delivery_note' | 'goods_receipt'
export type TemplateLayout = 'standard' | 'compact' | 'detailed'
export type PaperSize = 'A4' | 'A5' | 'thermal_80mm'

export interface DocumentTemplate {
  documentType: TemplateDocumentType
  layout: TemplateLayout
  paperSize: PaperSize
  showLogo: boolean
  /** Print NTN / STRN on the document. */
  showTaxNumbers: boolean
  showSignature: boolean
  terms: string
  footerNote: string
}

export type BarcodeSymbology = 'CODE128' | 'EAN13'
/** Label sizes in millimetres (width × height). */
export type LabelSize = '50x25' | '75x50' | '100x150'

export interface BarcodeSettings {
  symbology: BarcodeSymbology
  labelSize: LabelSize
  showProductName: boolean
  showPrice: boolean
}

export type LowStockTrigger = 'at_reorder_point' | 'above_reorder_point_10'

export interface AlertRules {
  lowStockTrigger: LowStockTrigger
  expiryWarningDays: number
  autoQuarantineExpired: boolean
}

export type NotificationEvent =
  | 'critical_stockout'
  | 'po_approval'
  | 'low_stock'
  | 'expiry_warning'
  | 'daily_digest'
  | 'supplier_overdue'
  | 'customer_payment_due'

export interface NotificationRule {
  event: NotificationEvent
  email: boolean
  inApp: boolean
  sms: boolean
}

export interface ReminderSettings {
  /** Remind every N hours once a supplier delivery is past its expected date. */
  supplierOverdueEveryHours: number
  /** Remind customers N days before a payment is due. */
  customerPaymentDaysBefore: number
  /** "HH:MM" (Pakistan time) for the daily digest. */
  dailyDigestTime: string
}

export interface DocumentSettings {
  templates: DocumentTemplate[]
  barcode: BarcodeSettings
  alerts: AlertRules
  notifications: NotificationRule[]
  reminders: ReminderSettings
}

// ─── Company profile and branding ───────────────────────────────────────────

/** Identity fields: the same record the Super Admin sees for this company. */
export interface CompanyIdentity {
  name: string
  slug: string
  code: string
  email: string
  phone: string
  website: string
  address: string
  city: string
  province: string
  country: string
  /** NTN (National Tax Number). */
  taxNumber: string
}

/** Branding the company controls for its own documents. */
export interface CompanyBranding {
  tagline: string
  logoDataUrl: string
  logoFileName: string
  /** STRN: Sales Tax Registration Number (FBR). Optional. */
  salesTaxNumber: string
  /** Accent colour used on printed documents (hex). */
  accentColor: string
  socialLink: string
}

export interface CompanyProfile {
  identity: CompanyIdentity
  branding: CompanyBranding
}

export type CompanyProfileInput = {
  identity: Omit<CompanyIdentity, 'slug' | 'code' | 'country'>
  branding: CompanyBranding
}

// ─── Staff and roles ────────────────────────────────────────────────────────

export type StaffStatus = 'active' | 'invited' | 'deactivated'

export interface CompanyStaff {
  id: string
  fullName: string
  email: string
  phone: string
  roleId: string
  /** Facilities this person works in. Empty = all facilities. */
  facilityIds: string[]
  status: StaffStatus
  /** The account that registered the company. It can't be deactivated or lose the Company Admin role. */
  isOwner: boolean
  invitedAt: string
  lastLoginAt: string | null
}

export interface StaffRow extends CompanyStaff {
  roleName: string
  /** "All facilities" or "WH-LHE-01 • Lahore Central, ..." */
  facilityLabel: string
}

export interface StaffListQuery {
  search?: string
  roleId?: string
  facilityId?: string
  status?: StaffStatus | ''
  page: number
  pageSize: number
}

export interface StaffInput {
  fullName: string
  email: string
  phone: string
  roleId: string
  facilityIds: string[]
}

export type WarehouseScope = 'assigned' | 'all'

export interface CompanyRole {
  id: string
  name: string
  description: string
  /** Built-in Company Admin role: full access, can't be changed or deleted. */
  isSystem: boolean
  /** 'assigned' = members only see the facilities they are assigned to. */
  warehouseScope: WarehouseScope
  permissions: PermissionMatrix
}

export interface CompanyRoleWithCount extends CompanyRole {
  staffCount: number
}

export interface CompanyRoleInput {
  name: string
  description: string
  warehouseScope: WarehouseScope
  /** Create only: start with another role's permissions. */
  copyFromRoleId?: string
}

// ─── Activity, dashboard, top bar ───────────────────────────────────────────

export type CompanyActivityKind = 'inventory' | 'purchasing' | 'sales' | 'warehouse' | 'staff' | 'settings'

export interface CompanyActivity {
  id: string
  kind: CompanyActivityKind
  message: string
  actor: string
  /** Facility the event happened in, if any. */
  facilityId: string | null
  createdAt: string
}

/** The company header and facility list shown in the top bar of every company page. */
export interface WorkspaceContext {
  company: { id: string; name: string; code: string; initials: string; logoDataUrl: string }
  facilities: Array<Pick<Facility, 'id' | 'code' | 'name' | 'kind' | 'status' | 'city'>>
  roleName: string
  /** False when the user's role only covers their assigned warehouses/branches. */
  canSeeAllFacilities: boolean
}

export interface WarehouseComparisonRow {
  id: string
  code: string
  name: string
  kind: FacilityKind
  managerName: string | null
  skuCount: number
  capacityUsedPercent: number | null
  stockValue: number
  openPicks: number
}

export interface CompanyDashboardSummary {
  stockValue: number
  stockValueLastMonth: number
  lowStockCount: number
  outOfStockCount: number
  pendingPurchaseOrders: number
  pendingPurchaseValue: number
  salesOrdersToFulfil: number
  readyToPack: number
  receivedTodayUnits: number
  receivedTodayGrns: number
  turnover: number
  turnoverLastYear: number
  costingMethod: CostingMethod
  comparison: WarehouseComparisonRow[]
  recentActivity: CompanyActivity[]
}
