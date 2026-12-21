import { beforeEach, describe, expect, it } from 'vitest'

import {
  DEFAULT_CATEGORY_STORAGE_KEY,
  readDefaultCategory,
  resolveDefaultCategory,
  saveDefaultCategory,
} from '../default-category'

const categories = [
  {
    category_id: 'food',
    category_name: '食費',
    sub_category_list: [
      { sub_category_id: 'lunch', sub_category_name: '昼食', enable: true },
      { sub_category_id: 'cafe', sub_category_name: 'カフェ', enable: false },
    ],
  },
]
const empty = { categoryId: '', subcategoryId: '' }
const food = { categoryId: 'food', subcategoryId: '' }

describe('default category', () => {
  beforeEach(() => localStorage.clear())

  it('stores a pair, a category alone, and clears both', () => {
    const pair = { ...food, subcategoryId: 'lunch' }
    saveDefaultCategory(pair)
    expect(resolveDefaultCategory(categories, readDefaultCategory())).toEqual(
      pair,
    )
    saveDefaultCategory(food)
    expect(resolveDefaultCategory(categories, readDefaultCategory())).toEqual(
      food,
    )
    saveDefaultCategory(empty)
    expect(readDefaultCategory()).toBeNull()
  })

  it.each(['cafe', 'unrelated'])(
    'ignores hidden or unrelated subcategory %s',
    (subcategoryId) => {
      expect(
        resolveDefaultCategory(categories, { ...food, subcategoryId }),
      ).toEqual(food)
    },
  )

  it('ignores a missing category', () => {
    expect(resolveDefaultCategory([], food)).toEqual(empty)
  })

  it('discards malformed data', () => {
    localStorage.setItem(
      DEFAULT_CATEGORY_STORAGE_KEY,
      JSON.stringify({
        version: 1,
        value: { categoryId: 'food', subcategoryId: 1 },
      }),
    )
    expect(readDefaultCategory()).toBeNull()
    expect(localStorage.getItem(DEFAULT_CATEGORY_STORAGE_KEY)).toBeNull()
  })
})
