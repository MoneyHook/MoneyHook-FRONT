import { ChevronRight, PiggyBank } from 'lucide-react'
import { Link } from 'react-router-dom'

import { ErrorState } from '@/shared/components/app-state'
import { Crossfade } from '@/shared/components/crossfade'
import { Button } from '@/shared/components/ui/button'
import { cn } from '@/shared/lib/utils'

import { useHomeDashboardController } from '../hooks/use-home-dashboard-controller'
import { CategoryCard } from './dashboard/category-card'
import { ChangesCard } from './dashboard/changes-card'
import { FixedSummaryCard } from './dashboard/fixed-summary-card'
import { HomeDashboardSkeleton } from './dashboard/home-dashboard-skeleton'
import { MonthHeader } from './dashboard/month-header'
import { SpendingPaceCard } from './dashboard/spending-pace-card'
import { SummaryCard } from './dashboard/summary-card'

export function HomeDashboard({
  hasActiveFamily = false,
}: {
  hasActiveFamily?: boolean
}) {
  const { dashboard, changes, month, handleMonthChange } =
    useHomeDashboardController()

  return (
    <section
      aria-labelledby="home-page-title"
      className="motion-route-enter mx-auto w-full max-w-7xl px-4 pt-2 pb-24 sm:px-6 sm:pt-4 md:px-8 md:pt-6 md:pb-10"
    >
      <MonthHeader
        hasActiveFamily={hasActiveFamily}
        maxMonth={month.currentMonthInput}
        monthInput={month.monthInput}
        monthLabel={month.monthLabel}
        onChange={handleMonthChange}
      />

      <Crossfade
        className="mt-2 sm:mt-6"
        value={dashboard.data ? month.month : 'pending'}
      >
        {dashboard.isPending ? <HomeDashboardSkeleton /> : null}
        {dashboard.isError ? (
          <ErrorState
            message={
              dashboard.error instanceof Error
                ? dashboard.error.message
                : 'ホームのデータを取得できませんでした。'
            }
            onRetry={() => void dashboard.refetch()}
            title="ホームを表示できません"
          />
        ) : null}
        {dashboard.data ? (
          <div className="space-y-3 sm:space-y-4">
            <SummaryCard
              data={dashboard.data}
              isBudgetPending={dashboard.isBudgetPending}
            />
            <SpendingPaceCard data={dashboard.data} />
            <div
              className={cn(
                'grid gap-3 sm:gap-4',
                changes.data && 'min-[400px]:grid-cols-[1.08fr_0.92fr]',
              )}
            >
              <CategoryCard data={dashboard.data} month={month.month} />
              {changes.data ? <ChangesCard data={changes.data} /> : null}
            </div>
            <FixedSummaryCard data={dashboard.data} month={month.month} />
          </div>
        ) : null}
      </Crossfade>
      <Button
        asChild
        variant="ghost"
        className="mt-4 flex h-auto w-full justify-start gap-3 rounded-2xl bg-card px-4 py-4 font-semibold transition-colors duration-150 hover:border-primary/40 hover:bg-card motion-reduce:transition-none sm:px-6 dark:hover:bg-card"
      >
        <Link to="/app/savings">
          <PiggyBank className="size-5 text-primary" aria-hidden />
          貯金メモ
          <ChevronRight
            className="ml-auto size-4 text-muted-foreground duration-150 group-hover/button:text-primary motion-safe:transition-[color,translate] motion-safe:group-hover/button:translate-x-[3px]"
            aria-hidden
          />
        </Link>
      </Button>
    </section>
  )
}
