import { ChevronRight, PiggyBank } from 'lucide-react'
import { Link } from 'react-router-dom'

import { ErrorState } from '@/shared/components/app-state'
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

      <div className="mt-2 sm:mt-6">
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
      </div>
      <Link
        className="mt-4 flex items-center gap-3 rounded-2xl bg-card px-4 py-4 text-sm font-semibold hover:bg-muted sm:px-6"
        to="/app/savings"
      >
        <PiggyBank className="size-5 text-primary" aria-hidden />
        貯金メモ
        <ChevronRight
          className="ml-auto size-4 text-muted-foreground"
          aria-hidden
        />
      </Link>
    </section>
  )
}
