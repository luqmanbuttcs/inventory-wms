import { useEffect, useId, useRef, type ReactNode } from 'react'
import { X } from 'lucide-react'
import { cn } from '@/utils/cn'

/**
 * Pop-up window built on the browser's native <dialog> element, which gives us
 * focus trapping, the Escape key and the dark backdrop for free.
 *
 *   <Modal open={isOpen} onClose={() => setIsOpen(false)} title="Add user" footer={<Button>Save</Button>}>
 *     ...form...
 *   </Modal>
 *
 * The content is only rendered while open, so forms start fresh each time.
 * Use <Drawer> (below) for a panel that slides in from the right.
 */
interface ModalProps {
  open: boolean
  onClose: () => void
  title: string
  description?: ReactNode
  children: ReactNode
  footer?: ReactNode
  size?: 'sm' | 'md' | 'lg' | 'xl'
  /** 'right' = full-height side panel (drawer). */
  placement?: 'center' | 'right'
  /** While true, Escape and backdrop clicks don't close it (e.g. during saving). */
  preventClose?: boolean
}

const sizeClasses = { sm: 'max-w-md', md: 'max-w-lg', lg: 'max-w-2xl', xl: 'max-w-4xl' }

export function Modal({
  open,
  onClose,
  title,
  description,
  children,
  footer,
  size = 'md',
  placement = 'center',
  preventClose = false,
}: ModalProps) {
  const dialogRef = useRef<HTMLDialogElement>(null)
  const titleId = useId()

  // Keep the native dialog in sync with the `open` prop.
  useEffect(() => {
    const dialog = dialogRef.current
    if (!dialog) return
    if (open && !dialog.open) dialog.showModal()
    if (!open && dialog.open) dialog.close()
  }, [open])

  function requestClose() {
    if (!preventClose) onClose()
  }

  const isDrawer = placement === 'right'

  return (
    <dialog
      ref={dialogRef}
      aria-labelledby={titleId}
      // Escape key: let React decide instead of the browser closing it directly.
      onCancel={(event) => {
        event.preventDefault()
        requestClose()
      }}
      // A click on the dialog element itself (not its content) is a click on the backdrop.
      onClick={(event) => {
        if (event.target === event.currentTarget) requestClose()
      }}
      className={cn(
        'border border-outline-variant bg-surface p-0 text-on-surface shadow-xl backdrop:bg-on-surface/40',
        isDrawer
          ? 'm-0 ml-auto h-dvh max-h-dvh w-full max-w-md rounded-none'
          : cn('m-auto w-[calc(100%-2rem)] rounded-lg', sizeClasses[size]),
      )}
    >
      {open && (
        <div className={cn('flex flex-col', isDrawer ? 'h-full' : 'max-h-[85dvh]')}>
          <header className="flex items-start justify-between gap-4 border-b border-outline-variant px-6 py-4">
            <div className="flex flex-col gap-1">
              <h2 id={titleId} className="font-display text-title-lg text-on-surface">
                {title}
              </h2>
              {description && <div className="text-body-sm text-on-surface-variant">{description}</div>}
            </div>
            <button
              type="button"
              onClick={requestClose}
              aria-label="Close"
              className="rounded p-1 text-on-surface-variant hover:bg-surface-low hover:text-on-surface"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </header>

          <div className="flex-1 overflow-y-auto px-6 py-5">{children}</div>

          {footer && (
            <footer className="flex flex-wrap justify-end gap-3 border-t border-outline-variant bg-surface-low px-6 py-4">
              {footer}
            </footer>
          )}
        </div>
      )}
    </dialog>
  )
}

/** Side panel that opens from the right, e.g. transaction details. */
export function Drawer(props: Omit<ModalProps, 'placement' | 'size'>) {
  return <Modal {...props} placement="right" />
}
