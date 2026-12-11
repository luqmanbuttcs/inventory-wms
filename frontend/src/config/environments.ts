import type { EnvironmentConfig, EnvironmentId } from '@/types/environment'

/**
 * The ONLY environments the app can talk to.
 *
 * Security note: the environment is chosen from this fixed list on the
 * Environment Selection screen. We never read an environment or API URL from
 * the address bar or from user input, so nobody can point the app at an
 * unknown backend by editing a URL.
 *
 * API URLs can be overridden per build with .env variables
 * (VITE_SANDBOX_API_URL / VITE_PRODUCTION_API_URL).
 */
export const ENVIRONMENTS: Record<EnvironmentId, EnvironmentConfig> = {
  sandbox: {
    id: 'sandbox',
    label: 'Sandbox',
    tagline: 'Demo & Testing',
    endpointLabel: 'sandbox.stockpulse.pk',
    apiBaseUrl: import.meta.env.VITE_SANDBOX_API_URL ?? 'https://sandbox-api.stockpulse.pk',
  },
  production: {
    id: 'production',
    label: 'Production',
    tagline: 'Live Operations',
    endpointLabel: 'app.stockpulse.pk',
    apiBaseUrl: import.meta.env.VITE_PRODUCTION_API_URL ?? 'https://api.stockpulse.pk',
  },
}

/** Type guard: true only for a known environment id. Used when reading saved values. */
export function isEnvironmentId(value: unknown): value is EnvironmentId {
  return value === 'sandbox' || value === 'production'
}
