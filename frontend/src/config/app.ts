/**
 * App-wide settings in one place.
 */
export const APP_NAME = 'StockPulse'
export const APP_TAGLINE = 'Enterprise Warehouse OS'

/**
 * When true, services answer from mock data instead of calling the backend.
 * Set VITE_USE_MOCK_API=false in .env once the NestJS API is ready.
 */
export const USE_MOCK_API = import.meta.env.VITE_USE_MOCK_API !== 'false'

/** Keys used for browser storage, kept together so they never clash. */
export const STORAGE_KEYS = {
  environment: 'stockpulse.environment',
  session: 'stockpulse.session',
  registrationDraft: 'stockpulse.registration.draft',
  registrationResult: 'stockpulse.registration.result',
  sidebarCollapsed: 'stockpulse.sidebarCollapsed',
  selectedFacility: 'stockpulse.company.selectedFacility',
} as const

/**
 * The company that issues StockPulse invoices (seller details printed on invoices).
 * Placeholder values: replace with the real registered details before going live.
 */
export const PLATFORM_LEGAL_ENTITY = {
  name: 'StockPulse Technologies (Pvt.) Ltd.',
  address: '3rd Floor, Arfa Software Technology Park, Ferozepur Road, Lahore',
  taxNumber: '0000000-0 (placeholder)',
  email: 'billing@stockpulse.pk',
}
