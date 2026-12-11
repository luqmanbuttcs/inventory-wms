import type { CompanyModule } from '@/types/permissions'
import { PATHS } from './paths'

/** Company modules that later sets build. Until then their links open a short "coming soon" page. */
export const COMING_SOON_MODULES: Array<{ path: string; module: CompanyModule; title: string; set: string; description: string }> = [
  {
    path: PATHS.companyProducts,
    module: 'products',
    title: 'Products',
    set: 'Set 04',
    description:
      'Product catalogue, variants, barcodes, pricing and reorder levels. Products will use the units, categories, brands and taxes you set up now.',
  },
  {
    path: PATHS.companyInventory,
    module: 'inventory',
    title: 'Inventory',
    set: 'Set 05',
    description: 'Stock levels, movements, transfers, adjustments and cycle counts across your warehouses and bin locations.',
  },
  {
    path: PATHS.companyPurchasing,
    module: 'purchasing',
    title: 'Purchasing',
    set: 'Set 06',
    description: 'Suppliers, purchase orders, approvals and goods receipts, numbered and approved using your rules.',
  },
  {
    path: PATHS.companySales,
    module: 'sales',
    title: 'Sales & Delivery',
    set: 'Set 07',
    description: 'Customers, sales orders, picking, packing, delivery notes and sales tax invoices.',
  },
  {
    path: PATHS.companyFinance,
    module: 'finance',
    title: 'Costing & Finance',
    set: 'Set 08',
    description: 'Stock valuation with your costing method, landed costs and financial summaries.',
  },
  {
    path: PATHS.companyReports,
    module: 'reports',
    title: 'Reports',
    set: 'Set 10',
    description: 'Stock, sales, purchase and tax reports with export to Excel and PDF.',
  },
]
