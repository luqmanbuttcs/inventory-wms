import type { ComponentProps, ReactNode } from 'react'
import { Link, type LinkProps } from 'react-router'
import { Loader2 } from 'lucide-react'
import { cn } from '@/utils/cn'

/**
 * Buttons used everywhere in the app.
 *
 * variant:
 *   primary   - main action (steel blue)
 *   secondary - white with border
 *   sandbox   - orange, for Sandbox actions
 *   ghost     - text only
 *   danger    - destructive actions (delete)
 * size: md (default) or lg
 *
 * Use <Button> for actions and <ButtonLink> when the button just navigates.
 */
type ButtonVariant = 'primary' | 'secondary' | 'sandbox' | 'ghost' | 'danger'
type ButtonSize = 'sm' | 'md' | 'lg'

interface StyleOptions {
  variant?: ButtonVariant
  size?: ButtonSize
  fullWidth?: boolean
}

const variantClasses: Record<ButtonVariant, string> = {
  primary: 'bg-primary text-on-primary shadow-sm hover:bg-primary-container',
  secondary: 'bg-surface text-primary border border-outline-variant hover:bg-surface-low',
  sandbox: 'bg-secondary text-on-secondary shadow-sm hover:bg-safety-orange',
  ghost: 'text-primary hover:bg-surface-container',
  danger: 'bg-error text-white shadow-sm hover:bg-on-error-container',
}

const sizeClasses: Record<ButtonSize, string> = {
  sm: 'px-3 py-1.5 text-label-md',
  md: 'px-6 py-2 text-label-lg',
  lg: 'px-8 py-3 text-label-lg',
}

function buttonClasses({ variant = 'primary', size = 'md', fullWidth }: StyleOptions, extra?: string) {
  return cn(
    'inline-flex items-center justify-center gap-2 rounded-md font-body transition-colors duration-150',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2',
    'disabled:cursor-not-allowed disabled:opacity-60',
    variantClasses[variant],
    sizeClasses[size],
    fullWidth && 'w-full',
    extra,
  )
}

interface ButtonProps extends ComponentProps<'button'>, StyleOptions {
  /** Shows a spinner and disables the button while an action runs. */
  isLoading?: boolean
  leftIcon?: ReactNode
  rightIcon?: ReactNode
}

export function Button({
  variant,
  size,
  fullWidth,
  isLoading = false,
  leftIcon,
  rightIcon,
  className,
  children,
  disabled,
  type = 'button',
  ...rest
}: ButtonProps) {
  return (
    <button
      type={type}
      className={buttonClasses({ variant, size, fullWidth }, className)}
      disabled={disabled || isLoading}
      aria-busy={isLoading}
      {...rest}
    >
      {isLoading ? <Loader2 className="size-4 animate-spin" aria-hidden="true" /> : leftIcon}
      {children}
      {!isLoading && rightIcon}
    </button>
  )
}

interface ButtonLinkProps extends LinkProps, StyleOptions {
  leftIcon?: ReactNode
  rightIcon?: ReactNode
}

export function ButtonLink({ variant, size, fullWidth, leftIcon, rightIcon, className, children, ...rest }: ButtonLinkProps) {
  return (
    <Link className={buttonClasses({ variant, size, fullWidth }, className)} {...rest}>
      {leftIcon}
      {children}
      {rightIcon}
    </Link>
  )
}
