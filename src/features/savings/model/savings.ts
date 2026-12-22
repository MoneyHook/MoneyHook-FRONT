import type { V1SavingsRecord } from '@/shared/api/generated/model'

export const yen = (amount: number) => '¥' + amount.toLocaleString('ja-JP')
export function formatLocalDate(date: Date) {
  return [
    String(date.getFullYear()).padStart(4, '0'),
    String(date.getMonth() + 1).padStart(2, '0'),
    String(date.getDate()).padStart(2, '0'),
  ].join('-')
}

export function validateSavings(date: string, amount: string, memo: string) {
  const errors: { date?: string; amount?: string; memo?: string } = {}
  const parsed = new Date(date + 'T00:00:00Z')
  if (
    !/^[0-9]{4}-\d\d-\d\d$/.test(date) ||
    !parsed.getUTCFullYear() ||
    parsed.toISOString().slice(0, 10) !== date
  )
    errors.date = '正しい日付を選択してください'
  if (!/^\d+$/.test(amount) || !Number.isSafeInteger(Number(amount)))
    errors.amount = '0〜9,007,199,254,740,991円の整数を入力してください'
  if (Array.from(memo).length > 500)
    errors.memo = '500文字以内で入力してください'
  return errors
}

export function difference(current: number, previous?: number) {
  if (previous === undefined) return null
  const delta = current - previous
  const sign = delta > 0 ? '+' : delta < 0 ? '−' : ''
  const percent =
    previous === 0
      ? ''
      : '（' + sign + ((Math.abs(delta) / previous) * 100).toFixed(1) + '%）'
  return { delta, label: sign + yen(Math.abs(delta)) + percent }
}

export function chartData(
  records: V1SavingsRecord[],
  months: number,
  end = formatLocalDate(new Date()),
) {
  const start = new Date(end + 'T00:00:00Z')
  const day = start.getUTCDate()
  start.setUTCMonth(start.getUTCMonth() - months, 1)
  const last = new Date(start)
  last.setUTCMonth(last.getUTCMonth() + 1, 0)
  start.setUTCDate(Math.min(day, last.getUTCDate()))
  return records
    .map((record) => ({
      date: Date.parse(record.recorded_on),
      amount: record.amount,
    }))
    .filter((point) => !months || point.date >= start.getTime())
    .reverse()
}
