import type { Dispatch, RefObject, SetStateAction } from 'react'

import type {
  CategoryWithSubcategoryResponseCategoryListItem,
  FrequentTransactionResponse,
} from '@/shared/api/generated/model'

import type { NewTransactionFormValues } from '../model/new-transaction'
import {
  applyTransactionRecommendation,
  type TransactionRecommendationOverrides,
} from '../model/transaction-recommendations'
type State<T> = Dispatch<SetStateAction<T>>
type Props = {
  categories: CategoryWithSubcategoryResponseCategoryListItem[]
  isEdit: boolean
  setFormOverride: State<NewTransactionFormValues | null>
  initialForm: NewTransactionFormValues
  setSelectionSheet: State<'category' | 'payment' | 'candidate' | null>
  setCategorySelectionStep: State<'category' | 'subcategory'>
  setRecommendationInput: State<string>
  recommendationOverrides: RefObject<TransactionRecommendationOverrides>
}
export function useTransactionFormSelection({
  categories,
  isEdit,
  setFormOverride,
  initialForm,
  setSelectionSheet,
  setCategorySelectionStep,
  setRecommendationInput,
  recommendationOverrides,
}: Props) {
  const selectCategory = (categoryId: string) => {
    recommendationOverrides.current.category = true
    const options =
      categories
        .find((category) => category.category_id === categoryId)
        ?.sub_category_list.filter((subcategory) => subcategory.enable) ?? []
    const onlyOption = isEdit && options.length === 1 ? options[0] : undefined
    setFormOverride((current) => ({
      ...(current ?? initialForm),
      categoryId,
      subcategoryId: onlyOption?.sub_category_id ?? '',
      subcategoryName: '',
    }))
    if (onlyOption) {
      setSelectionSheet(null)
      setCategorySelectionStep('category')
    } else {
      setCategorySelectionStep('subcategory')
    }
  }

  const selectFrequentTransaction = (
    transaction: FrequentTransactionResponse['transaction_list'][number],
  ) => {
    const overrides = { ...recommendationOverrides.current }
    setRecommendationInput(transaction.transaction_name)
    setFormOverride((current) =>
      applyTransactionRecommendation(
        current ?? initialForm,
        transaction,
        overrides,
      ),
    )
  }

  const confirmNewSubcategory = (name: string) => {
    recommendationOverrides.current.category = true
    setFormOverride((current) => ({
      ...(current ?? initialForm),
      subcategoryId: '',
      subcategoryName: name,
    }))
    setSelectionSheet(null)
    setCategorySelectionStep('category')
  }

  return {
    selectCategory,
    selectFrequentTransaction,
    confirmNewSubcategory,
  }
}
