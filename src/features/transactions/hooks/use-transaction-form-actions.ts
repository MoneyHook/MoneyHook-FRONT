import type { Dispatch, FormEvent, SetStateAction } from 'react'
import type { NavigateFunction } from 'react-router-dom'
import { toast } from 'sonner'

import type { V1TransactionResource } from '@/shared/api/generated/model'

import type { useTransactionFormMutations } from '../api/use-transaction-form-mutations'
import type { TransactionFormExtension } from '../model/form-extension'
import {
  type NewTransactionFormValues,
  validateNewTransaction,
} from '../model/new-transaction'
import { getTransactionMonth } from '../model/transaction-form'
type Props = {
  form: NewTransactionFormValues
  showValidationErrors: () => void
  isEdit: boolean
  transactionId?: string
  transaction: V1TransactionResource | null
  expectedVersion?: number
  mutations: ReturnType<typeof useTransactionFormMutations>
  navigate: NavigateFunction
  returnTo: string
  setDeleteDialogOpen: Dispatch<SetStateAction<boolean>>
  extension: TransactionFormExtension
}
export function useTransactionFormActions({
  form,
  showValidationErrors,
  isEdit,
  transactionId,
  transaction,
  expectedVersion,
  mutations,
  navigate,
  returnTo,
  setDeleteDialogOpen,
  extension,
}: Props) {
  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault()
    if (extension.isBlocked || extension.isSaving || mutations.isSaving) return
    const nextErrors = validateNewTransaction(form)
    if (Object.keys(nextErrors).length) {
      showValidationErrors()
      const formElement = event.currentTarget
      requestAnimationFrame(() => {
        const firstInvalid = formElement.querySelector<HTMLElement>(
          '[aria-invalid="true"]',
        )
        firstInvalid?.focus({ preventScroll: true })
        firstInvalid
          ?.closest('[data-transaction-field]')
          ?.scrollIntoView({ block: 'nearest' })
      })
      return
    }

    try {
      if (isEdit && transactionId) {
        await mutations.update(transactionId, form, expectedVersion)
        toast.success('取引を更新しました。')
        navigate(returnTo, {
          replace: true,
          state: { savedTransactionId: transactionId },
        })
        return
      }

      if (extension.onCreate) {
        await extension.onCreate(form)
        return
      }
      const savedTransactionId = await mutations.create(form)
      const month = getTransactionMonth(form.transactionDate)
      toast.success('取引を保存しました。')
      navigate(`/app/transactions?month=${month}&view=list`, {
        replace: true,
        state: { savedTransactionId },
      })
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : '取引を保存できませんでした。',
      )
    }
  }

  const handleDelete = async () => {
    if (!transactionId || !transaction) {
      return
    }

    try {
      await mutations.remove(transactionId, expectedVersion)
      setDeleteDialogOpen(false)
      toast.success('取引を削除しました。')
      navigate(returnTo, { replace: true })
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : '取引を削除できませんでした。',
      )
    }
  }

  return { handleSubmit, handleDelete }
}
