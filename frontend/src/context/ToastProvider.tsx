import { useCallback, useMemo, useState, type ReactNode } from 'react'
import { ToastViewport, type ToastMessage, type ToastVariant } from '@/components/ui/Toast'
import { ToastContext } from './ToastContext'

/**
 * App-wide toast notifications (small messages in the corner).
 *
 * Usage in any component:
 *   const toast = useToast()
 *   toast.success('Saved')
 *   toast.error('Could not save')
 */

const AUTO_CLOSE_MS = 4500

export function ToastProvider({ children }: { children: ReactNode }) {
  const [toasts, setToasts] = useState<ToastMessage[]>([])

  const dismiss = useCallback((id: number) => {
    setToasts((current) => current.filter((toast) => toast.id !== id))
  }, [])

  const show = useCallback(
    (variant: ToastVariant, message: string, title?: string) => {
      const id = Date.now() + Math.random()
      setToasts((current) => [...current, { id, variant, message, title }])
      setTimeout(() => dismiss(id), AUTO_CLOSE_MS)
    },
    [dismiss],
  )

  const value = useMemo(
    () => ({
      success: (message: string, title?: string) => show('success', message, title),
      error: (message: string, title?: string) => show('error', message, title),
      info: (message: string, title?: string) => show('info', message, title),
    }),
    [show],
  )

  return (
    <ToastContext.Provider value={value}>
      {children}
      <ToastViewport toasts={toasts} onDismiss={dismiss} />
    </ToastContext.Provider>
  )
}
