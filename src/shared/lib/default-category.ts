import type { CategoryWithSubcategoryResponseCategoryListItem } from '@/shared/api/generated/model'

import {
  PERSISTED_USER_DATA_PREFIX,
  readPersistedUserData,
  removePersistedUserData,
  writePersistedUserData,
} from './persisted-user-data'

export const DEFAULT_CATEGORY_STORAGE_KEY = `${PERSISTED_USER_DATA_PREFIX}default-category`
const VERSION = 1

type DefaultCategory = { categoryId: string; subcategoryId: string }

function isDefaultCategory(value: unknown): value is DefaultCategory {
  return (
    typeof value === 'object' &&
    value !== null &&
    'categoryId' in value &&
    typeof value.categoryId === 'string' &&
    value.categoryId.length > 0 &&
    'subcategoryId' in value &&
    typeof value.subcategoryId === 'string'
  )
}

export function readDefaultCategory() {
  return readPersistedUserData(
    DEFAULT_CATEGORY_STORAGE_KEY,
    VERSION,
    isDefaultCategory,
  )
}

export function resolveDefaultCategory(
  categories: CategoryWithSubcategoryResponseCategoryListItem[],
  saved: DefaultCategory | null,
): DefaultCategory {
  const category = categories.find(
    (item) => item.category_id === saved?.categoryId,
  )
  if (!category || !saved) return { categoryId: '', subcategoryId: '' }

  const subcategory = category.sub_category_list.find(
    (item) => item.enable && item.sub_category_id === saved.subcategoryId,
  )
  return {
    categoryId: category.category_id,
    subcategoryId: subcategory?.sub_category_id ?? '',
  }
}

export function saveDefaultCategory(value: DefaultCategory) {
  if (!value.categoryId) {
    removePersistedUserData(DEFAULT_CATEGORY_STORAGE_KEY)
    return
  }
  writePersistedUserData(DEFAULT_CATEGORY_STORAGE_KEY, VERSION, value)
}
