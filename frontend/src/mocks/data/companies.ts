import type { BillingCycle, SubscriptionStatus } from '@/types/billing'
import type { Company, CompanyUser } from '@/types/company'

/**
 * Mock tenant companies (the one list of companies used by every screen).
 *
 * Each company lives in exactly one environment: Sandbox and Production never share data.
 * Subscriptions, invoices and transactions are generated from these records in
 * billingSeed.ts, so all numbers on the dashboard add up.
 */

/** How each company's subscription looks today (used by billingSeed.ts). */
export interface SubscriptionSeed {
  companyId: string
  planId: string
  billingCycle: BillingCycle
  status: SubscriptionStatus
}

/** Compact description of a company; expanded into a full Company below. */
interface CompanySeed {
  id: string
  code: string
  slug: string
  name: string
  businessType: Company['businessType']
  status: Company['status']
  environment: Company['environment']
  domain: string
  phone: string
  address: string
  city: string
  province: string
  taxNumber: string
  owner: [fullName: string, title: string, emailUser: string]
  plan: [planId: string, billingCycle: BillingCycle, status: SubscriptionStatus]
  registeredAt: string
  branchCount: number
  staffCount: number
  productCount: number
  /** One warehouse per city; the first is the primary one. */
  warehouseCities: string[]
  applicationReference?: string
}

const companySeeds: CompanySeed[] = [
  {
    id: 'cmp-001',
    code: 'CMP-1001',
    slug: 'al-noor-distributors',
    name: 'Al-Noor Distributors (Pvt.) Ltd.',
    businessType: 'distributor',
    status: 'active',
    environment: 'production',
    domain: 'alnoor.pk',
    phone: '+92 42 35761234',
    address: 'Plot 42, Sundar Industrial Estate, Raiwind Road',
    city: 'Lahore',
    province: 'Punjab',
    taxNumber: '3520114-7',
    owner: ['Bilal Ahmed', 'Chief Executive Officer', 'owner'],
    plan: ['plan-enterprise', 'annual', 'active'],
    registeredAt: '2025-01-14T10:20:00+05:00',
    branchCount: 9,
    staffCount: 18,
    productCount: 12480,
    warehouseCities: ['Lahore', 'Faisalabad', 'Gujranwala', 'Sheikhupura'],
  },
  {
    id: 'cmp-002',
    code: 'CMP-1002',
    slug: 'indus-pharma',
    name: 'Indus Pharma Traders',
    businessType: 'wholesaler',
    status: 'suspended',
    environment: 'production',
    domain: 'indus-pharma.pk',
    phone: '+92 21 34567890',
    address: 'Shop 7, Bolton Market, M.A. Jinnah Road',
    city: 'Karachi',
    province: 'Sindh',
    taxNumber: '4219876-3',
    owner: ['Hamza Qureshi', 'Managing Partner', 'owner'],
    plan: ['plan-basic', 'monthly', 'past_due'],
    registeredAt: '2025-08-05T12:00:00+05:00',
    branchCount: 2,
    staffCount: 6,
    productCount: 2140,
    warehouseCities: ['Karachi', 'Hyderabad'],
  },
  {
    id: 'cmp-003',
    code: 'CMP-1003',
    slug: 'mehran-textiles',
    name: 'Mehran Textile Mills',
    businessType: 'manufacturer',
    status: 'active',
    environment: 'production',
    domain: 'mehrantextiles.pk',
    phone: '+92 41 8723456',
    address: 'Sargodha Road, Near Millat Chowk',
    city: 'Faisalabad',
    province: 'Punjab',
    taxNumber: '3310245-1',
    owner: ['Saima Rasheed', 'Director Operations', 'saima'],
    plan: ['plan-professional', 'annual', 'active'],
    registeredAt: '2025-03-22T09:45:00+05:00',
    branchCount: 5,
    staffCount: 14,
    productCount: 8420,
    warehouseCities: ['Faisalabad', 'Lahore', 'Karachi'],
  },
  {
    id: 'cmp-004',
    code: 'CMP-1004',
    slug: 'kohinoor-cash-carry',
    name: 'Kohinoor Cash & Carry',
    businessType: 'retailer',
    status: 'active',
    environment: 'production',
    domain: 'kohinoorcc.pk',
    phone: '+92 51 4412345',
    address: 'Murree Road, Committee Chowk',
    city: 'Rawalpindi',
    province: 'Punjab',
    taxNumber: '3740561-9',
    owner: ['Adeel Butt', 'Owner', 'adeel'],
    plan: ['plan-professional', 'monthly', 'active'],
    registeredAt: '2025-06-10T15:30:00+05:00',
    branchCount: 6,
    staffCount: 22,
    productCount: 15300,
    warehouseCities: ['Rawalpindi', 'Islamabad'],
  },
  {
    id: 'cmp-005',
    code: 'CMP-1005',
    slug: 'pak-agri-inputs',
    name: 'Pak Agri Inputs (Pvt.) Ltd.',
    businessType: 'distributor',
    status: 'active',
    environment: 'production',
    domain: 'pakagri.pk',
    phone: '+92 61 4567123',
    address: 'Vehari Road, Grain Market',
    city: 'Multan',
    province: 'Punjab',
    taxNumber: '3630987-2',
    owner: ['Rana Imran', 'Chief Executive', 'imran'],
    plan: ['plan-basic', 'monthly', 'active'],
    registeredAt: '2025-10-01T11:10:00+05:00',
    branchCount: 3,
    staffCount: 8,
    productCount: 1260,
    warehouseCities: ['Multan', 'Bahawalpur'],
  },
  {
    id: 'cmp-006',
    code: 'CMP-1006',
    slug: 'shaheen-logistics',
    name: 'Shaheen Logistics & Warehousing',
    businessType: 'logistics',
    status: 'active',
    environment: 'production',
    domain: 'shaheenlogistics.pk',
    phone: '+92 21 35081234',
    address: 'Plot 18, Sector 23, Korangi Industrial Area',
    city: 'Karachi',
    province: 'Sindh',
    taxNumber: '4210332-6',
    owner: ['Kamran Shaikh', 'Managing Director', 'kamran'],
    plan: ['plan-enterprise', 'monthly', 'active'],
    registeredAt: '2025-02-18T10:00:00+05:00',
    branchCount: 12,
    staffCount: 30,
    productCount: 24100,
    warehouseCities: ['Karachi', 'Port Qasim', 'Hyderabad', 'Lahore', 'Islamabad'],
  },
  {
    id: 'cmp-007',
    code: 'CMP-1007',
    slug: 'sialkot-sports-gear',
    name: 'Sialkot Sports Gear Exports',
    businessType: 'manufacturer',
    status: 'active',
    environment: 'production',
    domain: 'sialkotsports.pk',
    phone: '+92 52 3556789',
    address: 'Small Industrial Estate, Shahab Pura Road',
    city: 'Sialkot',
    province: 'Punjab',
    taxNumber: '3460118-4',
    owner: ['Naveed Akhtar', 'Director', 'naveed'],
    plan: ['plan-professional', 'monthly', 'cancelled'],
    registeredAt: '2026-04-12T14:00:00+05:00',
    branchCount: 2,
    staffCount: 9,
    productCount: 3380,
    warehouseCities: ['Sialkot'],
  },
  {
    id: 'cmp-008',
    code: 'CMP-1008',
    slug: 'hyderabad-electronics',
    name: 'Hyderabad Electronics Hub',
    businessType: 'retailer',
    status: 'active',
    environment: 'production',
    domain: 'hydelectronics.pk',
    phone: '+92 22 2781234',
    address: 'Saddar Bazaar, Shop 22',
    city: 'Hyderabad',
    province: 'Sindh',
    taxNumber: '4120675-8',
    owner: ['Sana Memon', 'Owner', 'sana'],
    plan: ['plan-basic', 'annual', 'expired'],
    registeredAt: '2025-11-01T10:00:00+05:00',
    branchCount: 2,
    staffCount: 5,
    productCount: 2900,
    warehouseCities: ['Hyderabad'],
  },
  {
    id: 'cmp-009',
    code: 'CMP-1009',
    slug: 'quetta-dry-fruits',
    name: 'Quetta Dry Fruits Co.',
    businessType: 'wholesaler',
    status: 'active',
    environment: 'production',
    domain: 'quettadryfruits.pk',
    phone: '+92 81 2834567',
    address: 'Jinnah Road, Liaquat Bazaar',
    city: 'Quetta',
    province: 'Balochistan',
    taxNumber: '5440221-0',
    owner: ['Abdul Wali Kakar', 'Proprietor', 'wali'],
    plan: ['plan-free', 'monthly', 'active'],
    registeredAt: '2026-07-20T09:00:00+05:00',
    branchCount: 1,
    staffCount: 3,
    productCount: 310,
    warehouseCities: ['Quetta'],
  },
  {
    id: 'cmp-010',
    code: 'CMP-1010',
    slug: 'peshawar-auto-parts',
    name: 'Peshawar Auto Parts Centre',
    businessType: 'wholesaler',
    status: 'active',
    environment: 'production',
    domain: 'pesautoparts.pk',
    phone: '+92 91 2567890',
    address: 'G.T. Road, Karkhano Market',
    city: 'Peshawar',
    province: 'Khyber Pakhtunkhwa',
    taxNumber: '1730556-5',
    owner: ['Faisal Khan', 'Managing Partner', 'faisal'],
    plan: ['plan-basic', 'monthly', 'active'],
    registeredAt: '2026-09-03T12:30:00+05:00',
    branchCount: 2,
    staffCount: 7,
    productCount: 4100,
    warehouseCities: ['Peshawar', 'Mardan'],
  },
  {
    id: 'cmp-011',
    code: 'CMP-1011',
    slug: 'gujranwala-building',
    name: 'Gujranwala Building Materials',
    businessType: 'distributor',
    status: 'active',
    environment: 'production',
    domain: 'gbm.pk',
    phone: '+92 55 3845678',
    address: 'G.T. Road, Near Chanda Qila',
    city: 'Gujranwala',
    province: 'Punjab',
    taxNumber: '3410987-3',
    owner: ['Tahir Mehmood', 'Chief Executive', 'tahir'],
    plan: ['plan-professional', 'monthly', 'trial'],
    registeredAt: '2026-12-02T10:15:00+05:00',
    branchCount: 4,
    staffCount: 11,
    productCount: 2650,
    warehouseCities: ['Gujranwala', 'Sialkot'],
  },
  {
    id: 'cmp-012',
    code: 'CMP-1012',
    slug: 'margalla-foods',
    name: 'Margalla Foods (Pvt.) Ltd.',
    businessType: 'manufacturer',
    status: 'pending',
    environment: 'production',
    domain: 'margallafoods.pk',
    phone: '+92 51 2345678',
    address: 'Plot 31, I-9/2 Industrial Area',
    city: 'Islamabad',
    province: 'Islamabad Capital Territory',
    taxNumber: '6110432-9',
    owner: ['Mariam Javed', 'Director Supply Chain', 'mariam'],
    plan: ['plan-professional', 'monthly', 'trial'],
    registeredAt: '2026-12-09T16:40:00+05:00',
    branchCount: 3,
    staffCount: 4,
    productCount: 0,
    warehouseCities: ['Islamabad', 'Lahore'],
    applicationReference: 'APP-2026-48213-PRD',
  },
  {
    id: 'cmp-013',
    code: 'CMP-1013',
    slug: 'lahore-chemicals',
    name: 'Lahore Chemicals Trading',
    businessType: 'distributor',
    status: 'pending',
    environment: 'production',
    domain: 'lhrchem.pk',
    phone: '+92 42 37654321',
    address: 'Shah Alam Market, Shop 112',
    city: 'Lahore',
    province: 'Punjab',
    taxNumber: '3520876-1',
    owner: ['Zeeshan Haider', 'Owner', 'zeeshan'],
    plan: ['plan-basic', 'monthly', 'trial'],
    registeredAt: '2026-12-10T11:05:00+05:00',
    branchCount: 1,
    staffCount: 2,
    productCount: 0,
    warehouseCities: ['Lahore'],
    applicationReference: 'APP-2026-51877-PRD',
  },
  {
    id: 'cmp-014',
    code: 'CMP-1014',
    slug: 'indus-valley-rice',
    name: 'Indus Valley Rice Exporters',
    businessType: 'wholesaler',
    status: 'active',
    environment: 'production',
    domain: 'ivrice.pk',
    phone: '+92 71 5634567',
    address: 'Military Road, Grain Market',
    city: 'Sukkur',
    province: 'Sindh',
    taxNumber: '4510765-2',
    owner: ['Ghulam Mustafa', 'Managing Director', 'mustafa'],
    plan: ['plan-professional', 'annual', 'active'],
    registeredAt: '2025-05-05T10:30:00+05:00',
    branchCount: 4,
    staffCount: 12,
    productCount: 640,
    warehouseCities: ['Sukkur', 'Larkana', 'Karachi'],
  },

  // ---- Sandbox (demo data only) ----
  {
    id: 'cmp-demo',
    code: 'CMP-9001',
    slug: 'demo-traders',
    name: 'Demo Traders (Sandbox)',
    businessType: 'distributor',
    status: 'active',
    environment: 'sandbox',
    domain: 'demotraders.pk',
    phone: '+92 42 11112222',
    address: 'Demo Plaza, Main Boulevard, Gulberg III',
    city: 'Lahore',
    province: 'Punjab',
    taxNumber: '0000001-1',
    owner: ['Sara Khan', 'Company Admin', 'owner'],
    plan: ['plan-professional', 'monthly', 'active'],
    registeredAt: '2026-06-05T10:00:00+05:00',
    branchCount: 3,
    staffCount: 8,
    productCount: 1200,
    warehouseCities: ['Lahore', 'Karachi', 'Islamabad'],
  },
  {
    id: 'cmp-sbx-002',
    code: 'CMP-9002',
    slug: 'sandbox-retail-test',
    name: 'Sandbox Retail Test Co.',
    businessType: 'retailer',
    status: 'pending',
    environment: 'sandbox',
    domain: 'retailtest.pk',
    phone: '+92 21 11113333',
    address: 'Test Street 1, Clifton Block 5',
    city: 'Karachi',
    province: 'Sindh',
    taxNumber: '0000002-2',
    owner: ['Test Owner', 'Owner', 'test'],
    plan: ['plan-basic', 'monthly', 'trial'],
    registeredAt: '2026-12-08T10:00:00+05:00',
    branchCount: 1,
    staffCount: 2,
    productCount: 0,
    warehouseCities: ['Karachi'],
    applicationReference: 'APP-2026-10001-SBX',
  },
  {
    id: 'cmp-sbx-003',
    code: 'CMP-9003',
    slug: 'qa-pharma-sandbox',
    name: 'QA Pharma (Sandbox)',
    businessType: 'wholesaler',
    status: 'suspended',
    environment: 'sandbox',
    domain: 'qapharma.pk',
    phone: '+92 51 11114444',
    address: 'QA Lane, Blue Area',
    city: 'Islamabad',
    province: 'Islamabad Capital Territory',
    taxNumber: '0000003-3',
    owner: ['QA Manager', 'Manager', 'qa'],
    plan: ['plan-basic', 'monthly', 'past_due'],
    registeredAt: '2026-08-15T10:00:00+05:00',
    branchCount: 1,
    staffCount: 3,
    productCount: 450,
    warehouseCities: ['Islamabad'],
  },
]

/** Turn a city into a short warehouse code part, e.g. "Faisalabad" -> "FSD". */
const CITY_CODES: Record<string, string> = {
  Lahore: 'LHE',
  Karachi: 'KHI',
  Islamabad: 'ISB',
  Rawalpindi: 'RWP',
  Faisalabad: 'FSD',
  Multan: 'MUX',
  Hyderabad: 'HDD',
  Peshawar: 'PEW',
  Quetta: 'UET',
  Sialkot: 'SKT',
  Gujranwala: 'GRW',
  Sukkur: 'SKZ',
}

function cityCode(city: string): string {
  return CITY_CODES[city] ?? city.replace(/[^A-Za-z]/g, '').slice(0, 3).toUpperCase()
}

function toCompany(seed: CompanySeed): Company {
  const [ownerName, ownerTitle, ownerEmailUser] = seed.owner
  return {
    id: seed.id,
    code: seed.code,
    slug: seed.slug,
    name: seed.name,
    businessType: seed.businessType,
    status: seed.status,
    environment: seed.environment,
    email: `info@${seed.domain}`,
    phone: seed.phone,
    website: `https://www.${seed.domain}`,
    address: seed.address,
    city: seed.city,
    province: seed.province,
    country: 'Pakistan',
    taxNumber: seed.taxNumber,
    owner: {
      fullName: ownerName,
      title: ownerTitle,
      email: `${ownerEmailUser}@${seed.domain}`,
      phone: seed.phone,
    },
    planId: seed.plan[0],
    branchCount: seed.branchCount,
    staffCount: seed.staffCount,
    productCount: seed.productCount,
    warehouses: seed.warehouseCities.map((city, index) => ({
      code: `WH-${cityCode(city)}-${String(index + 1).padStart(2, '0')}`,
      name: index === 0 ? `${city} Main Warehouse` : `${city} Regional Store`,
      city,
      type: index === 0 ? 'primary' : 'regional',
      isActive: true,
    })),
    registeredAt: seed.registeredAt,
    applicationReference: seed.applicationReference ?? '',
  }
}

export const seedCompanies: Company[] = companySeeds.map(toCompany)

export const seedSubscriptionPlans: SubscriptionSeed[] = companySeeds.map((seed) => ({
  companyId: seed.id,
  planId: seed.plan[0],
  billingCycle: seed.plan[1],
  status: seed.plan[2],
}))

// ---------------------------------------------------------------------------
// Company staff accounts (shown on the Company Details "Users" tab).
// Generated from a name list so each company gets `staffCount` users.
// ---------------------------------------------------------------------------

const STAFF_NAMES = [
  'Ali Raza', 'Hina Aslam', 'Waqas Ahmed', 'Nida Farooq', 'Imran Shah', 'Rabia Noor',
  'Asad Mehmood', 'Mehwish Iqbal', 'Junaid Akram', 'Sadia Khalid', 'Kashif Nawaz', 'Amna Tariq',
  'Shahid Hussain', 'Iqra Saleem', 'Tariq Jamil', 'Ayesha Noman', 'Bilal Yousaf', 'Hafsa Riaz',
  'Danish Ali', 'Maira Khan', 'Usama Zafar', 'Komal Abbas', 'Farhan Qadir', 'Zara Sheikh',
  'Noman Ijaz', 'Laiba Anwar', 'Owais Raza', 'Sobia Ashraf', 'Haris Malik', 'Areeba Hassan',
]

const STAFF_ROLES = ['Warehouse Manager', 'Purchase Officer', 'Sales Officer', 'Warehouse Staff', 'Accountant', 'Warehouse Staff']

export function createCompanyUsers(company: Company): CompanyUser[] {
  const domain = company.email.split('@')[1]
  const owner: CompanyUser = {
    id: `${company.id}-usr-01`,
    companyId: company.id,
    fullName: company.owner.fullName,
    email: company.owner.email,
    roleLabel: 'Company Admin (Owner)',
    isActive: company.status !== 'suspended',
    lastLoginAt: company.status === 'pending' ? null : '2026-12-10T19:30:00+05:00',
  }

  // Start at a different name for each company so lists don't all look the same.
  const offset = Number(company.code.replace(/\D/g, '')) % STAFF_NAMES.length
  const staff = Array.from({ length: Math.max(company.staffCount - 1, 0) }, (_, index): CompanyUser => {
    const fullName = STAFF_NAMES[(offset + index) % STAFF_NAMES.length]
    const emailUser = fullName.toLowerCase().replace(/\s+/g, '.')
    return {
      id: `${company.id}-usr-${String(index + 2).padStart(2, '0')}`,
      companyId: company.id,
      fullName,
      email: `${emailUser}@${domain}`,
      roleLabel: STAFF_ROLES[index % STAFF_ROLES.length],
      isActive: index % 9 !== 8,
      lastLoginAt: company.status === 'pending' ? null : `2026-12-${String(10 - (index % 9)).padStart(2, '0')}T1${index % 9}:15:00+05:00`,
    }
  })

  return [owner, ...staff]
}
