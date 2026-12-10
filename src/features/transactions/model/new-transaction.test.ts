import { describe, expect, it } from 'vitest'

import {
  createNewTransactionValues,
  validateNewTransaction,
} from './new-transaction'

describe('validateNewTransaction', () => {
  it('accepts API-compatible values', () => {
    expect(
      validateNewTransaction({
        ...createNewTransactionValues(new Date(2026, 7, 30)),
        amount: '1200',
        transactionName: 'ランチ',
        categoryId: '10',
        subcategoryId: '11',
      }),
    ).toEqual({})
  })

  it('rejects missing fields, invalid dates, and out-of-range amounts', () => {
    expect(
      validateNewTransaction({
        ...createNewTransactionValues(),
        transactionDate: '2026-02-30',
        amount: '10000000',
        transactionName: '',
      }),
    ).toEqual({
      transactionDate: '日付を選択してください',
      amount: '1〜9,999,999円の整数で入力してください',
      transactionName: '取引名を入力してください',
      categoryId: 'カテゴリを選択してください',
      subcategoryId: 'サブカテゴリを選択してください',
    })
  })

  it('distinguishes a missing amount from zero while the form is being corrected', () => {
    const values = createNewTransactionValues()
    expect(validateNewTransaction(values).amount).toBe('金額を入力してください')
    expect(validateNewTransaction({ ...values, amount: '00' }).amount).toBe(
      '1円以上で入力してください',
    )
    expect(
      validateNewTransaction({ ...values, amount: '1' }).amount,
    ).toBeUndefined()
  })

  it('accepts the upper bounds and rejects a transaction name one character longer', () => {
    const values = {
      ...createNewTransactionValues(new Date(2026, 7, 30)),
      amount: '9999999',
      transactionName: 'あ'.repeat(32),
      categoryId: '10',
      subcategoryId: '11',
    }
    expect(validateNewTransaction(values)).toEqual({})
    expect(
      validateNewTransaction({
        ...values,
        transactionName: `${values.transactionName}い`,
      }),
    ).toEqual({ transactionName: '32文字以内で入力してください' })
  })

  it('accepts a new subcategory name and validates its trimmed length', () => {
    const values = {
      ...createNewTransactionValues(new Date(2026, 8, 25)),
      amount: '1200',
      transactionName: 'コーヒー',
      categoryId: '10',
      subcategoryName: '  カフェ  ',
    }
    expect(validateNewTransaction(values)).toEqual({})
    expect(
      validateNewTransaction({
        ...values,
        subcategoryName: 'あいうえおかきくけこさしすせそたち',
      }),
    ).toEqual({
      subcategoryName: '16文字以内で入力してください',
    })
    expect(
      validateNewTransaction({ ...values, subcategoryName: '　' }),
    ).toEqual({
      subcategoryName: 'サブカテゴリ名を入力してください',
    })
  })
})
