/**
 * The two isolated platform environments.
 * - sandbox:    demo / testing / training data
 * - production: live company operations
 */
export type EnvironmentId = 'sandbox' | 'production'

/** Fixed settings for one environment (see src/config/environments.ts). */
export interface EnvironmentConfig {
  id: EnvironmentId
  label: string
  /** Short tag shown in badges, e.g. "Demo & Testing". */
  tagline: string
  /** Host name shown to the user, e.g. "app.stockpulse.pk". */
  endpointLabel: string
  /** Base URL the API layer will call for this environment. */
  apiBaseUrl: string
}
