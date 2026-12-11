/**
 * One error type for every failed API call (real or mock), so screens can
 * always show `error.message` to the user.
 */
export class ApiError extends Error {
  readonly status: number
  readonly code: string

  constructor(message: string, status = 400, code = 'BAD_REQUEST') {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
  }
}

/** Turn any thrown value into a readable message for the UI. */
export function getErrorMessage(error: unknown): string {
  if (error instanceof Error) return error.message
  return 'Something went wrong. Please try again.'
}
