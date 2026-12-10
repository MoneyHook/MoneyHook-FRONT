import type { ReactNode } from 'react'

import { FieldError } from '@/shared/components/field-error'
import { cn } from '@/shared/lib/utils'

export function TransactionField({
  children,
  error,
  errorId,
  alignError = 'end',
}: {
  children: ReactNode
  error?: string
  errorId: string
  alignError?: 'start' | 'end'
}) {
  return (
    <div
      className="scroll-mt-4 scroll-mb-24 sm:scroll-mb-4"
      data-transaction-field
    >
      {children}
      <FieldError
        className={cn(
          'px-4 pb-2.5 sm:px-5',
          alignError === 'end' && 'justify-end text-end',
        )}
        id={errorId}
      >
        {error}
      </FieldError>
    </div>
  )
}
