import { Boxes, Cog, ShoppingCart, Truck, Users, Warehouse, type LucideIcon } from 'lucide-react'
import type { StatusStyle } from '@/components/ui/StatusBadge'
import type {
  BarcodeSymbology,
  BinType,
  CompanyActivityKind,
  CostingMethod,
  CurrencyCode,
  DocumentType,
  FacilityStatus,
  FacilityType,
  LabelSize,
  LowStockTrigger,
  NegativeStockPolicy,
  NotificationEvent,
  PaperSize,
  PricingMode,
  RoundingRule,
  SequenceReset,
  StaffStatus,
  TaxKind,
  TemplateDocumentType,
  TemplateLayout,
  UnitKind,
  WarehouseScope,
  ZoneType,
} from '@/types/workspace'

/**
 * Labels for every fixed choice in the company portal.
 * Drop-downs, badges and tables all read from here, so a label changes in one place.
 */

export const FACILITY_TYPE_LABELS: Record<FacilityType, string> = {
  primary_warehouse: 'Primary Warehouse',
  regional_warehouse: 'Regional Warehouse',
  cold_storage: 'Cold Storage',
  sales_branch: 'Sales Branch',
  distribution_branch: 'Distribution Branch',
}

/** Which facility types belong to warehouses and which to branches. */
export const WAREHOUSE_TYPES: FacilityType[] = ['primary_warehouse', 'regional_warehouse', 'cold_storage']
export const BRANCH_TYPES: FacilityType[] = ['sales_branch', 'distribution_branch']

export const FACILITY_STATUS: Record<FacilityStatus, StatusStyle> = {
  active: { label: 'Active', tone: 'success' },
  inactive: { label: 'Inactive', tone: 'neutral' },
}

export const ZONE_TYPE_LABELS: Record<ZoneType, string> = {
  ambient: 'Ambient Storage',
  cold: 'Cold Storage',
  bulk: 'Bulk Storage',
  receiving: 'Receiving',
  dispatch: 'Dispatch',
  quarantine: 'Quarantine / Returns',
}

export const BIN_TYPE_LABELS: Record<BinType, string> = {
  storage: 'Storage',
  picking: 'Picking',
  bulk: 'Bulk',
  receiving: 'Receiving',
  staging: 'Staging',
  quarantine: 'Quarantine',
}

export const UNIT_KIND_LABELS: Record<UnitKind, string> = {
  count: 'Count (pieces)',
  weight: 'Weight',
  volume: 'Volume',
  length: 'Length',
}

export const TAX_KIND_LABELS: Record<TaxKind, string> = {
  sales_tax: 'Sales Tax (GST)',
  further_tax: 'Further Tax',
  exempt: 'Exempt',
}

export const CURRENCY_LABELS: Record<CurrencyCode, string> = {
  PKR: 'PKR (Rs) – Pakistani Rupee',
  USD: 'USD ($) – US Dollar',
  AED: 'AED – UAE Dirham',
}

export const ROUNDING_LABELS: Record<RoundingRule, string> = {
  two_decimals: 'Standard – 2 decimals (Rs 1,234.56)',
  whole: 'Nearest rupee (Rs 1,235)',
  nearest_5: 'Nearest 5 rupees (Rs 1,232 → Rs 1,230)',
}

export const PRICING_MODE_LABELS: Record<PricingMode, string> = {
  exclusive: 'Tax-exclusive',
  inclusive: 'Tax-inclusive',
}

export const MONTH_OPTIONS = [
  'January',
  'February',
  'March',
  'April',
  'May',
  'June',
  'July',
  'August',
  'September',
  'October',
  'November',
  'December',
].map((label, index) => ({ value: String(index + 1), label }))

export const DOCUMENT_TYPE_LABELS: Record<DocumentType, string> = {
  purchase_order: 'Purchase Order',
  goods_receipt: 'Goods Receipt Note',
  sales_order: 'Sales Order',
  sales_invoice: 'Sales Invoice',
  delivery_note: 'Delivery Note',
  stock_adjustment: 'Stock Adjustment',
  stock_transfer: 'Stock Transfer',
}

export const SEQUENCE_RESET_LABELS: Record<SequenceReset, string> = {
  never: 'Never reset',
  yearly: 'Reset every year',
  monthly: 'Reset every month',
}

export const COSTING_METHODS: Record<CostingMethod, { label: string; description: string }> = {
  fifo: {
    label: 'FIFO (First-In, First-Out)',
    description: 'The oldest stock is used first, and cost of goods sold uses the oldest purchase prices. Best for expiry-dated goods.',
  },
  weighted_average: {
    label: 'Weighted Average Cost',
    description: 'Each receipt updates one average cost per product. Simple and smooths out price changes.',
  },
}

export const NEGATIVE_STOCK_LABELS: Record<NegativeStockPolicy, string> = {
  block: 'Block – never pick or ship more than is in stock',
  warn: 'Warn – allow with a supervisor override',
  allow: 'Allow – fix it on the next receipt',
}

export const TEMPLATE_DOCUMENT_LABELS: Record<TemplateDocumentType, string> = {
  purchase_order: 'Purchase Order',
  sales_invoice: 'Sales Tax Invoice',
  delivery_note: 'Delivery Note / Challan',
  goods_receipt: 'Goods Receipt Note',
}

export const TEMPLATE_LAYOUT_LABELS: Record<TemplateLayout, string> = {
  standard: 'Standard',
  compact: 'Compact',
  detailed: 'Detailed (with batch & expiry)',
}

export const PAPER_SIZE_LABELS: Record<PaperSize, string> = {
  A4: 'A4',
  A5: 'A5',
  thermal_80mm: 'Thermal roll (80 mm)',
}

export const SYMBOLOGY_LABELS: Record<BarcodeSymbology, string> = {
  CODE128: 'Code 128 (letters and numbers)',
  EAN13: 'EAN-13 (13-digit retail barcode)',
}

export const LABEL_SIZE_LABELS: Record<LabelSize, string> = {
  '50x25': '50 × 25 mm – shelf, bin and item labels',
  '75x50': '75 × 50 mm – carton labels',
  '100x150': '100 × 150 mm – pallet / shipping labels',
}

export const LOW_STOCK_TRIGGER_LABELS: Record<LowStockTrigger, string> = {
  at_reorder_point: 'At or below the reorder point',
  above_reorder_point_10: 'When within 10% of the reorder point',
}

export const NOTIFICATION_EVENTS: Record<NotificationEvent, { label: string; description: string }> = {
  critical_stockout: { label: 'Critical stock-outs', description: 'A product runs out in a warehouse.' },
  po_approval: { label: 'Purchase order approvals', description: 'A PO is waiting for your approval.' },
  low_stock: { label: 'Low stock', description: 'A product reaches its low-stock trigger.' },
  expiry_warning: { label: 'Expiry warnings', description: 'Batches are close to their expiry date.' },
  daily_digest: { label: 'Daily warehouse digest', description: 'A summary of yesterday’s movements.' },
  supplier_overdue: { label: 'Overdue supplier deliveries', description: 'A supplier misses its expected delivery date.' },
  customer_payment_due: { label: 'Customer payment reminders', description: 'Sent to customers before an invoice is due.' },
}

export const STAFF_STATUS: Record<StaffStatus, StatusStyle> = {
  active: { label: 'Active', tone: 'success' },
  invited: { label: 'Invited', tone: 'primary' },
  deactivated: { label: 'Deactivated', tone: 'neutral' },
}

export const WAREHOUSE_SCOPE_LABELS: Record<WarehouseScope, string> = {
  assigned: 'Only their assigned warehouses/branches',
  all: 'All warehouses and branches',
}

export const COMPANY_ACTIVITY_ICONS: Record<CompanyActivityKind, LucideIcon> = {
  inventory: Boxes,
  purchasing: ShoppingCart,
  sales: Truck,
  warehouse: Warehouse,
  staff: Users,
  settings: Cog,
}

/** Accent colours offered for printed documents. */
export const ACCENT_COLORS = [
  { value: '#00375e', label: 'Steel blue' },
  { value: '#0f766e', label: 'Teal' },
  { value: '#15803d', label: 'Green' },
  { value: '#b45309', label: 'Amber' },
  { value: '#b91c1c', label: 'Red' },
  { value: '#4338ca', label: 'Indigo' },
  { value: '#1f2937', label: 'Charcoal' },
]
