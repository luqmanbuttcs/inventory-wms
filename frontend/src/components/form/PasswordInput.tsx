import { useState } from 'react'
import { Eye, EyeOff, Lock } from 'lucide-react'
import { TextInput, type TextInputProps } from './TextInput'

/**
 * Password input with a show/hide button.
 */
export function PasswordInput({ leftIcon = Lock, ...rest }: Omit<TextInputProps, 'type' | 'rightSlot'>) {
  const [isVisible, setIsVisible] = useState(false)
  const Icon = isVisible ? EyeOff : Eye

  return (
    <TextInput
      {...rest}
      leftIcon={leftIcon}
      type={isVisible ? 'text' : 'password'}
      rightSlot={
        <button
          type="button"
          onClick={() => setIsVisible((visible) => !visible)}
          aria-label={isVisible ? 'Hide password' : 'Show password'}
          aria-pressed={isVisible}
          className="rounded p-1 text-on-surface-variant hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary"
        >
          <Icon className="size-4" aria-hidden="true" />
        </button>
      }
    />
  )
}
