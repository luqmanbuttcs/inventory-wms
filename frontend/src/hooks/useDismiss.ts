import { useEffect, type RefObject } from 'react'

/**
 * Closes a pop-up menu when the user clicks outside it or presses Escape.
 *   const menuRef = useRef<HTMLDivElement>(null)
 *   useDismiss(menuRef, isOpen, () => setIsOpen(false))
 */
export function useDismiss(ref: RefObject<HTMLElement | null>, isOpen: boolean, onDismiss: () => void) {
  useEffect(() => {
    if (!isOpen) return
    function handlePointer(event: PointerEvent) {
      if (ref.current && !ref.current.contains(event.target as Node)) onDismiss()
    }
    function handleKey(event: KeyboardEvent) {
      if (event.key === 'Escape') onDismiss()
    }
    document.addEventListener('pointerdown', handlePointer)
    document.addEventListener('keydown', handleKey)
    return () => {
      document.removeEventListener('pointerdown', handlePointer)
      document.removeEventListener('keydown', handleKey)
    }
  }, [ref, isOpen, onDismiss])
}
