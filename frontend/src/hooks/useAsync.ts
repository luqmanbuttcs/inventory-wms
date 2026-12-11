import { useCallback, useEffect, useState } from 'react'
import { getErrorMessage } from '@/services/api/apiError'

/**
 * Loads data from a service and tracks loading / error state.
 *
 * Wrap the loader in useCallback so it only changes when its inputs change:
 *
 *   const loadCompanies = useCallback(() => companyService.list(query), [query])
 *   const { data, isLoading, error, reload } = useAsync(loadCompanies)
 *
 * While new data loads, the previous data stays on screen (no flicker in tables).
 */
interface AsyncResult<T> {
  loader: () => Promise<T>
  version: number
  data?: T
  error?: string
}

export function useAsync<T>(loader: () => Promise<T>) {
  const [version, setVersion] = useState(0)
  const [result, setResult] = useState<AsyncResult<T> | null>(null)

  useEffect(() => {
    let isCurrent = true // ignore answers that arrive after the inputs changed
    loader().then(
      (data) => isCurrent && setResult({ loader, version, data }),
      (error: unknown) => isCurrent && setResult((previous) => ({ loader, version, data: previous?.data, error: getErrorMessage(error) })),
    )
    return () => {
      isCurrent = false
    }
  }, [loader, version])

  const reload = useCallback(() => setVersion((value) => value + 1), [])

  // Loading = we have no answer yet for the current loader/version.
  const isLoading = result === null || result.loader !== loader || result.version !== version

  return { data: result?.data, error: isLoading ? undefined : result?.error, isLoading, reload }
}
