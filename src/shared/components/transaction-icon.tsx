import { getBrandIconSource } from '@/shared/lib/brand-icon'
import { getCategoryPresentation } from '@/shared/lib/category-presentation'
import { cn } from '@/shared/lib/utils'

const sizes = {
  row: ['size-10 sm:size-11', 'size-5'],
  compact: ['size-8', 'size-4'],
  chip: ['size-5', 'size-3.5'],
} as const

export function TransactionIcon({
  name,
  categoryName,
  isIncome,
  size = 'row',
}: {
  name: string
  categoryName: string
  isIncome?: boolean
  size?: keyof typeof sizes
}) {
  const [containerSize, iconSize] = sizes[size]
  const source = getBrandIconSource(name)
  if (source) {
    return (
      <span
        className={cn(
          'flex shrink-0 items-center justify-center',
          containerSize,
        )}
      >
        <img
          alt=""
          className="max-h-full rounded-[22%]"
          src={source}
          width="32"
          height="32"
        />
      </span>
    )
  }

  const { icon: Icon, iconClassName } = getCategoryPresentation(categoryName, {
    isIncome,
  })
  return (
    <span
      className={cn(
        'flex shrink-0 items-center justify-center rounded-full',
        containerSize,
        iconClassName,
      )}
    >
      <Icon aria-hidden="true" className={iconSize} />
    </span>
  )
}
