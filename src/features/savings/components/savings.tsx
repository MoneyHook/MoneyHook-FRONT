import { ChevronLeft, Ellipsis, PiggyBank, Plus } from 'lucide-react'
import { useState } from 'react'
import { Link } from 'react-router-dom'
import { toast } from 'sonner'

import type { V1SavingsRecord } from '@/shared/api/generated/model'
import { AnimatedList } from '@/shared/components/animated-list'
import { ErrorState, LoadingState } from '@/shared/components/app-state'
import { Crossfade } from '@/shared/components/crossfade'
import { Button } from '@/shared/components/ui/button'
import { Card } from '@/shared/components/ui/card'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/shared/components/ui/dropdown-menu'
import { useConfirmation } from '@/shared/hooks/use-confirmation'

import { useSavings } from '../api/use-savings'
import { difference, yen } from '../model/savings'
import { SavingsChart } from './savings-chart'
import { SavingsEditor } from './savings-editor'

function Change({ amount, previous }: { amount: number; previous?: number }) {
  const change = difference(amount, previous)
  if (!change) return null
  return (
    <p className="flex flex-wrap items-baseline gap-x-2 text-xs tabular-nums">
      <span className="text-muted-foreground">前回比</span>
      <span
        className={
          change.delta < 0
            ? 'text-expense'
            : change.delta > 0
              ? 'text-chart-2'
              : 'text-muted-foreground'
        }
      >
        {change.label}
      </span>
    </p>
  )
}

export function Savings({ uid }: { uid: string }) {
  const { query, mutation } = useSavings(uid)
  const [editor, setEditor] = useState<V1SavingsRecord | null | undefined>()
  const confirm = useConfirmation()
  const records = query.data ?? []
  const latest = records[0]
  function open(record: V1SavingsRecord | null) {
    mutation.reset()
    setEditor(record)
  }
  async function remove(record: V1SavingsRecord) {
    if (
      await confirm({
        title: '記録を削除しますか？',
        description:
          record.recorded_on +
          ' の貯金メモを削除します。この操作は取り消せません。',
        actionLabel: '削除する',
        destructive: true,
        dismissOnOverlayClick: true,
      })
    ) {
      mutation.mutate(
        { id: record.id },
        {
          onError: (err) => toast.error(err.message),
          onSuccess: () => toast.success('記録を削除しました'),
        },
      )
    }
  }
  return (
    <section className="mx-auto w-full max-w-3xl min-w-0 space-y-4 px-4 pt-4 pb-28 sm:space-y-5 sm:px-6 sm:pt-8">
      <Link
        className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
        to="/app/home"
      >
        <ChevronLeft className="size-4" />
        ホーム
      </Link>
      <h1 className="text-2xl font-bold">貯金メモ</h1>
      {query.isPending ? (
        <LoadingState label="貯金メモを取得中">
          <div className="h-48 animate-pulse rounded-2xl bg-muted" />
        </LoadingState>
      ) : query.isError ? (
        <ErrorState
          message="貯金メモを取得できませんでした。"
          onRetry={() => void query.refetch()}
        />
      ) : (
        <Crossfade value={latest ? 'records' : 'empty'}>
          <div className="space-y-4 sm:space-y-5">
            <Card className="items-center gap-4 p-6 text-center sm:p-8">
              {latest ? (
                <div className="space-y-2">
                  <h2 className="font-medium text-muted-foreground">
                    現在の貯金残高
                  </h2>
                  <p className="text-3xl font-bold tracking-tight break-all tabular-nums sm:text-4xl">
                    {yen(latest.amount)}
                  </p>
                  <div className="flex justify-center">
                    <Change
                      amount={latest.amount}
                      previous={records[1]?.amount}
                    />
                  </div>
                  <p className="text-xs text-muted-foreground">
                    最終記録 {latest.recorded_on.replaceAll('-', '/')}
                  </p>
                </div>
              ) : (
                <>
                  <PiggyBank className="size-10 text-primary" aria-hidden />
                  <h2 className="text-base font-semibold">
                    最初の貯金残高を記録しましょう
                  </h2>
                </>
              )}
              <Button
                className="h-11 px-6"
                size="lg"
                disabled={mutation.isPending}
                onClick={() => open(null)}
              >
                <Plus />
                残高を記録する
              </Button>
            </Card>
            {latest && (
              <>
                <SavingsChart records={records} />
                <Card className="gap-1 px-4 pt-5 pb-1 sm:px-6">
                  <h2 className="font-semibold">記録履歴</h2>
                  <AnimatedList changeKey={records.length} className="divide-y">
                    {records.map((record, i) => (
                      <li key={record.id} className="py-4">
                        <div className="flex items-start gap-1">
                          <time className="mt-1.5 shrink-0 text-xs sm:text-sm">
                            {record.recorded_on.replaceAll('-', '/')}
                          </time>
                          <div className="ml-auto flex min-w-0 flex-col items-end gap-1 pt-1 text-right break-all">
                            <p className="text-base font-semibold tabular-nums">
                              {yen(record.amount)}
                            </p>
                            <Change
                              amount={record.amount}
                              previous={records[i + 1]?.amount}
                            />
                          </div>
                          <DropdownMenu>
                            <DropdownMenuTrigger asChild>
                              <Button
                                size="icon"
                                variant="ghost"
                                disabled={mutation.isPending}
                                aria-label={record.recorded_on + ' の操作'}
                              >
                                <Ellipsis />
                              </Button>
                            </DropdownMenuTrigger>
                            <DropdownMenuContent align="end">
                              <DropdownMenuItem onSelect={() => open(record)}>
                                編集
                              </DropdownMenuItem>
                              <DropdownMenuItem
                                variant="destructive"
                                onSelect={() => void remove(record)}
                              >
                                削除
                              </DropdownMenuItem>
                            </DropdownMenuContent>
                          </DropdownMenu>
                        </div>
                        {record.memo && (
                          <p className="mt-2 wrap-anywhere whitespace-pre-wrap text-muted-foreground">
                            {record.memo}
                          </p>
                        )}
                      </li>
                    ))}
                  </AnimatedList>
                </Card>
              </>
            )}
          </div>
        </Crossfade>
      )}
      {editor !== undefined && (
        <SavingsEditor
          key={editor?.id ?? 'new'}
          record={editor}
          records={records}
          busy={mutation.isPending}
          error={mutation.error?.message ?? ''}
          onEdit={open}
          onClose={() => setEditor(undefined)}
          onSave={(input) =>
            mutation.mutate(
              { id: editor?.id, input },
              {
                onSuccess: () => {
                  setEditor(undefined)
                  toast.success('貯金メモを保存しました')
                },
              },
            )
          }
        />
      )}
    </section>
  )
}
