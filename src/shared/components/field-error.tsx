import { AlertCircle } from 'lucide-react'
import type { ComponentProps } from 'react'

import { cn } from '@/shared/lib/utils'

export function FieldError({
  children,
  className,
  ...props
}: ComponentProps<'p'>) {
  if (!children) return null

  return (
    <p
      {...props}
      className={cn(
        'flex items-start gap-1.5 text-xs leading-5 font-normal text-error-text motion-safe:animate-in motion-safe:duration-150 motion-safe:fade-in',
        className,
      )}
      data-slot="field-error"
    >
      <AlertCircle aria-hidden="true" className="mt-0.75 size-3.5 shrink-0" />
      <span>{children}</span>
    </p>
  )
}
