/// <reference types="vite/client" />

/** Environment variables the app reads (all optional). See .env.example. */
interface ImportMetaEnv {
  readonly VITE_USE_MOCK_API?: string
  readonly VITE_SANDBOX_API_URL?: string
  readonly VITE_PRODUCTION_API_URL?: string
}

interface ImportMeta {
  readonly env: ImportMetaEnv
}
