import { describe, expect, it } from 'vitest'

import { chartData, difference, validateSavings } from './savings'

describe('貯金メモ', () => {
  it('初回・ゼロからの増加・取り崩しを区別する', () => {
    expect(difference(100)).toBeNull()
    expect(difference(100, 0)?.label).toBe('+¥100')
    expect(difference(0, 100)?.label).toBe('−¥100（−100.0%）')
    expect(difference(1850000, 1800000)?.label).toBe('+¥50,000（+2.8%）')
    expect(difference(100, 100)?.label).toBe('¥0（0.0%）')
  })
  it('期間開始時と最終日に残高を繰り越し、初回記録前は補わない', () => {
    const records = [
      { id: '2', recorded_on: '2026-04-01', amount: 130000 },
      { id: '1', recorded_on: '2026-01-01', amount: 100000 },
    ]
    expect(chartData(records, 6, '2026-08-31')).toEqual([
      { date: Date.parse('2026-02-28'), amount: 100000 },
      { date: Date.parse('2026-04-01'), amount: 130000 },
      { date: Date.parse('2026-08-31'), amount: 130000 },
    ])
    expect(chartData(records, 1, '2026-08-31').map((p) => p.amount)).toEqual([
      130000, 130000,
    ])
    expect(chartData(records, 0, '2026-02-01').map((p) => p.amount)).toEqual([
      100000, 100000,
    ])
    expect(chartData([], 6, '2026-02-01')).toEqual([])
  })
  it('月末で期間を区切り、境界日の記録を重複させない', () => {
    const records = [
      '2026-08-31',
      '2026-02-28',
      '2026-02-27',
      '2025-01-01',
    ].map((recorded_on, amount) => ({
      recorded_on,
      amount,
      id: String(amount),
    }))
    const amounts = (months: number) =>
      chartData(records, months, '2026-08-31').map((p) => p.amount)
    expect(amounts(6)).toEqual([1, 0])
    expect(amounts(12)).toEqual([3, 2, 1, 0])
    expect(amounts(0)).toEqual([3, 2, 1, 0])
    expect(difference(records[0].amount, records[2].amount)?.delta).toBe(-2)
  })
  it('日付・金額・メモの境界値を検証する', () => {
    expect(validateSavings('2024-02-29', '0', '🌸'.repeat(500))).toEqual({})
    expect(
      Object.keys(validateSavings('2026-02-29', '-1', 'あ'.repeat(501))),
    ).toEqual(['date', 'amount', 'memo'])
    for (const value of ['', '1.2', '1e3', '9007199254740992'])
      expect(validateSavings('2026-12-01', value, '').amount).toBeTruthy()
  })
})
