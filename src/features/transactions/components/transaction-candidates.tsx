import { ChevronDown } from 'lucide-react'

import type { FrequentTransactionResponseTransactionListItem } from '@/shared/api/generated/model/frequentTransactionResponseTransactionListItem'
import { TransactionIcon } from '@/shared/components/transaction-icon'
import { Badge } from '@/shared/components/ui/badge'
import { Button } from '@/shared/components/ui/button'
import { Card } from '@/shared/components/ui/card'

const CANDIDATES_PREVIEW_COUNT = 6

type TransactionCandidatesProps = {
  transactions: FrequentTransactionResponseTransactionListItem[]
  onSelect: (
    transaction: FrequentTransactionResponseTransactionListItem,
  ) => void
  onOpenMore: () => void
}

export function TransactionCandidateChip({
  transaction,
  onSelect,
}: {
  transaction: FrequentTransactionResponseTransactionListItem
  onSelect: (
    transaction: FrequentTransactionResponseTransactionListItem,
  ) => void
}) {
  return (
    <Button
      variant="ghost"
      aria-label={`${transaction.transaction_name}を候補から適用`}
      className="group h-auto gap-0 rounded-full border-0 bg-transparent p-0 text-left font-normal whitespace-normal outline-none hover:bg-transparent focus-visible:ring-3 focus-visible:ring-ring/50 active:translate-y-0 dark:hover:bg-transparent"
      onClick={() => onSelect(transaction)}
      type="button"
    >
      <Badge
        className="h-9 gap-1.5 rounded-full px-3 text-sm font-medium group-hover:bg-muted [&>span]:shrink-0 [&>span+span]:max-w-52 [&>span+span]:min-w-0 [&>span+span]:truncate"
        variant="outline"
      >
        <TransactionIcon
          name={transaction.transaction_name}
          categoryName={transaction.category_name}
          size="chip"
        />
        <span>{transaction.transaction_name}</span>
      </Badge>
    </Button>
  )
}

export function TransactionCandidates({
  transactions,
  onSelect,
  onOpenMore,
}: TransactionCandidatesProps) {
  const visibleTransactions = transactions.slice(0, CANDIDATES_PREVIEW_COUNT)
  const hasMoreTransactions = transactions.length > CANDIDATES_PREVIEW_COUNT

  return (
    <Card
      aria-labelledby="transaction-candidates-title"
      className="block px-4 py-2 sm:px-5 sm:py-5"
      role="region"
    >
      <div className="flex items-baseline justify-between gap-3">
        <div>
          <h2
            className="text-sm font-semibold tracking-[-0.03em] sm:text-base"
            id="transaction-candidates-title"
          >
            よく使う項目
          </h2>
        </div>
        {hasMoreTransactions ? (
          <Button
            aria-label="取引候補をもっと表示"
            className="size-11 rounded-full border-primary/50 text-primary hover:bg-primary/5"
            onClick={onOpenMore}
            size="icon-lg"
            type="button"
            variant="outline"
          >
            <ChevronDown aria-hidden="true" />
          </Button>
        ) : null}
      </div>
      <div className="mt-3 flex flex-wrap gap-2">
        {visibleTransactions.map((transaction) => (
          <TransactionCandidateChip
            key={`${transaction.transaction_name}-${transaction.category_id}-${transaction.sub_category_id}`}
            onSelect={onSelect}
            transaction={transaction}
          />
        ))}
      </div>
    </Card>
  )
}
