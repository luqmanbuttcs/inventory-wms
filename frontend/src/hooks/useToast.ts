import { useContext } from 'react'
import { ToastContext } from '@/context/ToastContext'

/** Show success / error / info messages. Must be used inside <ToastProvider>. */
export function useToast() {
  const context = useContext(ToastContext)
  if (!context) throw new Error('useToast must be used inside <ToastProvider>')
  return context
}
