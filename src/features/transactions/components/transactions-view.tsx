import { Plus, X } from 'lucide-react'
import { useEffect, useRef, useState } from 'react'
import { useLocation, useNavigationType } from 'react-router-dom'

import { ErrorState } from '@/shared/components/app-state'
import { Button } from '@/shared/components/ui/button'
import { Sheet, SheetContent } from '@/shared/components/ui/sheet'
import { Tabs, TabsContent } from '@/shared/components/ui/tabs'

import { useFilterMotion } from '../hooks/use-filter-motion'
import { useTransactionsController } from '../hooks/use-transactions-controller'
import { EMPTY_TRANSACTION_FILTERS } from '../model/transaction-filters'
import { highlightTransactionChange } from './highlight-transaction-change'
import { TransactionsCalendarPanel } from './transactions/transactions-calendar-panel'
import {
  ActiveFilterChips,
  TransactionFilterButton,
  TransactionsFilterPanel,
} from './transactions/transactions-filter-controls'
import { TransactionsListPanel } from './transactions/transactions-list-panel'
import { TransactionsSkeleton } from './transactions/transactions-states'
import { TransactionsViewTabs } from './transactions/transactions-view-tabs'

export function TransactionsView() {
  const controller = useTransactionsController()
  const view = controller.view
  const [isHeaderCompact, setIsHeaderCompact] = useState(false)

  useEffect(() => {
    window.scrollTo({ top: 0, behavior: 'instant' })

    const updateHeader = () => {
      const scrollTop = window.scrollY
      setIsHeaderCompact((compact) =>
        compact ? scrollTop > 0 : scrollTop > 16,
      )
    }

    updateHeader()
    window.addEventListener('scroll', updateHeader, { passive: true })
    return () => window.removeEventListener('scroll', updateHeader)
  }, [view])

  const location = useLocation()
  const navigation = useNavigationType()
  const { content, captureFilters } = useFilterMotion(location.key)
  const applyFilters = () => {
    captureFilters()
    controller.applyFilters()
  }
  const highlighted = useRef<string | null>(null)
  useEffect(() => {
    const id = location.state?.savedTransactionId
    if (
      navigation !== 'REPLACE' ||
      typeof id !== 'string' ||
      controller.isFetching ||
      controller.isError ||
      highlighted.current === location.key
    )
      return
    const row = content.current?.querySelector<HTMLElement>(
      `[data-transaction-id="${CSS.escape(id)}"]`,
    )
    if (!row) return
    highlighted.current = location.key
    row.scrollIntoView({ block: 'center', behavior: 'instant' })
    highlightTransactionChange(row)
  }, [
    content,
    controller.isFetching,
    controller.isError,
    controller.filteredData,
    location,
    navigation,
  ])

  return (
    <>
      <section
        aria-labelledby="transactions-page-title"
        className="motion-route-enter mx-auto w-full max-w-6xl px-4 pt-2 pb-[calc(4.5rem+env(safe-area-inset-bottom))] sm:px-6 sm:pt-4 md:px-8 md:pt-6 md:pb-10"
      >
        <Tabs
          className="gap-0"
          onValueChange={(value) =>
            controller.changeView(value as typeof controller.view)
          }
          value={controller.view}
        >
          <div
            className={`sticky top-0 z-10 bg-background/95 backdrop-blur transition-[padding] duration-200 ease-out motion-reduce:transition-none ${isHeaderCompact ? 'pt-1' : 'pt-2 sm:pt-3'}`}
          >
            <header
              className="flex items-center justify-between gap-4"
              data-compact={isHeaderCompact || undefined}
              data-slot="transactions-page-header"
            >
              <h1
                className={`font-semibold tracking-[-0.04em] transition-[font-size] duration-200 ease-out motion-reduce:transition-none ${isHeaderCompact ? 'text-base' : 'text-xl sm:text-2xl'}`}
                id="transactions-page-title"
              >
                取引
              </h1>
              <div className="flex items-center gap-1">
                <div className="md:hidden">
                  <TransactionFilterButton
                    activeCount={controller.activeFilterCount}
                    onClick={controller.openMobileFilters}
                  />
                </div>
                <TransactionFilterButton
                  activeCount={controller.activeFilterCount}
                  className="hidden md:inline-flex"
                  onClick={controller.openDesktopFilters}
                />
              </div>
            </header>
            <div
              className={`transition-[margin-top] duration-200 ease-out motion-reduce:transition-none ${isHeaderCompact ? 'mt-1' : 'mt-3 sm:mt-4'}`}
            >
              <TransactionsViewTabs compact={isHeaderCompact} />
            </div>
          </div>
          <div ref={content} key={view} data-slot="transactions-content">
            {controller.data && controller.activeFilterCount ? (
              <div className="pt-4 sm:pt-5">
                <ActiveFilterChips
                  filters={controller.filters}
                  items={controller.data.items}
                  onRemove={(key) => {
                    captureFilters()
                    controller.removeFilter(key)
                  }}
                  references={controller.references}
                  resultCount={controller.filteredData?.items.length ?? 0}
                />
              </div>
            ) : null}
            {controller.isPending ? (
              <TransactionsSkeleton
                view={controller.view}
                month={controller.month}
              />
            ) : null}
            {controller.isError ? (
              <ErrorState
                message={
                  controller.error instanceof Error
                    ? controller.error.message
                    : '取引データを取得できませんでした。'
                }
                onRetry={() => void controller.refetch()}
                title="取引を表示できません"
              />
            ) : null}
            <TabsContent value="list">
              {controller.data && controller.filteredData ? (
                <TransactionsListPanel
                  data={controller.filteredData}
                  hasFilters={Boolean(controller.activeFilterCount)}
                  month={controller.month}
                  onClearFilters={() => {
                    captureFilters()
                    controller.clearAppliedFilters()
                  }}
                  onMonthChange={controller.changeMonth}
                  onOpen={controller.openTransaction}
                />
              ) : null}
            </TabsContent>
            <TabsContent value="calendar">
              {controller.data && controller.filteredData ? (
                <TransactionsCalendarPanel
                  direction={
                    navigation === 'POP'
                      ? undefined
                      : location.state?.monthDirection
                  }
                  data={controller.filteredData}
                  month={controller.month}
                  onDateChange={controller.changeDate}
                  onMonthChange={controller.changeMonth}
                  onOpen={controller.openTransaction}
                  selectedDate={controller.selectedDate}
                />
              ) : null}
            </TabsContent>
          </div>
        </Tabs>
      </section>

      <Sheet
        onOpenChange={controller.setMobileFilterOpen}
        open={controller.mobileFilterOpen}
      >
        <SheetContent
          className="max-h-[88svh] rounded-t-[2rem] border-x-0 px-0 pb-[max(1rem,env(safe-area-inset-bottom))]"
          showCloseButton={false}
          side="bottom"
        >
          <div className="mx-auto mt-3 h-1.5 w-12 rounded-full bg-muted" />
          <div className="flex items-center justify-between px-5 pt-4 pb-1">
            <h2 className="text-xl font-semibold">絞り込み</h2>
            <Button
              aria-label="絞り込みを閉じる"
              onClick={() => controller.setMobileFilterOpen(false)}
              size="icon-lg"
              variant="ghost"
            >
              <X aria-hidden="true" />
            </Button>
          </div>
          <TransactionsFilterPanel
            draft={controller.draftFilters}
            onApply={applyFilters}
            onChange={controller.setDraftFilters}
            onClear={() =>
              controller.setDraftFilters(EMPTY_TRANSACTION_FILTERS)
            }
            references={controller.references}
          />
        </SheetContent>
      </Sheet>

      <Sheet
        onOpenChange={controller.setDesktopFilterOpen}
        open={controller.desktopFilterOpen}
      >
        <SheetContent
          className="inset-y-4 right-4 hidden h-[calc(100%-2rem)] w-[min(26rem,calc(100vw-2rem))] max-w-none gap-0 rounded-l-[2rem] rounded-r-none border md:flex"
          showCloseButton={false}
          side="right"
        >
          <div className="flex items-center justify-between border-b px-6 py-5">
            <h2 className="text-xl font-semibold">絞り込み</h2>
            <Button
              aria-label="絞り込みを閉じる"
              onClick={() => controller.setDesktopFilterOpen(false)}
              size="icon-lg"
              variant="ghost"
            >
              <X aria-hidden="true" />
            </Button>
          </div>
          <TransactionsFilterPanel
            draft={controller.draftFilters}
            onApply={applyFilters}
            onChange={controller.setDraftFilters}
            onClear={() =>
              controller.setDraftFilters(EMPTY_TRANSACTION_FILTERS)
            }
            references={controller.references}
          />
        </SheetContent>
      </Sheet>

      <Button
        aria-label="新しい取引を追加"
        className="fixed right-8 bottom-6 z-30 hidden size-14 rounded-full shadow-lg md:inline-flex"
        onClick={controller.openNewTransaction}
        size="icon-lg"
        title="新しい取引を追加"
      >
        <Plus aria-hidden="true" className="size-7" />
      </Button>
    </>
  )
}
