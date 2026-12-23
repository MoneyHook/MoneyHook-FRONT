import { useSearchParams } from 'react-router-dom'
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts'

import type { V1SavingsRecord } from '@/shared/api/generated/model'
import { Crossfade } from '@/shared/components/crossfade'
import { Button } from '@/shared/components/ui/button'
import { Card } from '@/shared/components/ui/card'

import { chartData, yen } from '../model/savings'

const ranges = [
  [6, '6ヶ月'],
  [12, '1年'],
  [0, '全期間'],
] as const
const compact = new Intl.NumberFormat('ja-JP', {
  notation: 'compact',
  maximumFractionDigits: 1,
})
const dateLabel = (value: number) =>
  new Date(value).toISOString().slice(0, 10).replaceAll('-', '/')

export function SavingsChart({ records }: { records: V1SavingsRecord[] }) {
  const [search, setSearch] = useSearchParams()
  const months =
    ranges.find(([n]) => String(n) === search.get('months'))?.[0] ?? 12
  const points = chartData(records, months)
  return (
    <Card className="p-4 sm:p-6">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-semibold">貯金残高の推移</h2>
        <div className="relative grid grid-cols-3 rounded-lg bg-muted p-1">
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 col-start-1 col-end-2 row-start-1 row-end-2 rounded-lg bg-primary motion-safe:transition-transform motion-safe:duration-200 motion-safe:ease-out"
            style={{
              transform: `translateX(${ranges.findIndex(([n]) => months === n) * 100}%)`,
            }}
          />
          {ranges.map(([n, label]) => (
            <Button
              key={n}
              size="sm"
              variant="ghost"
              className="relative aria-pressed:text-primary-foreground aria-pressed:hover:bg-transparent aria-pressed:hover:text-primary-foreground dark:aria-pressed:hover:bg-transparent"
              aria-pressed={months === n}
              onClick={() =>
                setSearch({ months: String(n) }, { replace: true })
              }
            >
              {label}
            </Button>
          ))}
        </div>
      </div>
      <Crossfade value={months}>
        {points.length < 2 ? (
          <p className="py-8 text-center text-sm text-muted-foreground">
            {points.length
              ? '次の記録から残高の変化を表示します。'
              : 'この期間の記録はありません。'}
          </p>
        ) : (
          <div className="h-52 min-w-0 sm:h-64">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart
                data={points}
                margin={{
                  top: 16,
                  right: months === 6 ? 20 : 30,
                  bottom: 4,
                  left: 0,
                }}
              >
                <CartesianGrid
                  stroke="var(--border)"
                  strokeDasharray="4 5"
                  vertical={false}
                />
                <XAxis
                  dataKey="date"
                  type="number"
                  domain={['dataMin', 'dataMax']}
                  ticks={points.map((p) => p.date)}
                  minTickGap={20}
                  tickFormatter={(value) =>
                    dateLabel(value).slice(months === 6 ? 5 : 2)
                  }
                  tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                  axisLine={false}
                  tickLine={false}
                />
                <YAxis
                  width={58}
                  tickFormatter={(value) => compact.format(value)}
                  tick={{ fontSize: 11, fill: 'var(--muted-foreground)' }}
                  axisLine={false}
                  tickLine={false}
                  domain={['auto', 'auto']}
                  allowDecimals={false}
                />
                <Tooltip
                  isAnimationActive={false}
                  labelFormatter={(value) =>
                    typeof value === 'number' ? dateLabel(value) : ''
                  }
                  wrapperStyle={{ maxWidth: '100%' }}
                  formatter={(value) => [yen(Number(value)), '残高']}
                  contentStyle={{
                    backgroundColor: 'var(--card)',
                    borderColor: 'var(--border)',
                    borderRadius: 12,
                    fontSize: 12,
                    whiteSpace: 'normal',
                    overflowWrap: 'anywhere',
                  }}
                />
                <Line
                  type="linear"
                  dataKey="amount"
                  stroke="var(--chart-series-1)"
                  strokeWidth={2.5}
                  dot={points.length < 40 ? { r: 3 } : false}
                  isAnimationActive={false}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        )}
      </Crossfade>
    </Card>
  )
}
