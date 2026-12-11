import { createContext } from 'react'

/**
 * Shape of the toast context. The state lives in ToastProvider.tsx;
 * components use the useToast() hook:
 *   const toast = useToast()
 *   toast.success('Saved')
 */
export interface ToastContextValue {
  success: (message: string, title?: string) => void
  error: (message: string, title?: string) => void
  info: (message: string, title?: string) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)
