import { useState } from 'react'

import type {
  V1SavingsInput,
  V1SavingsRecord,
} from '@/shared/api/generated/model'
import { FieldError } from '@/shared/components/field-error'
import { Button } from '@/shared/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'

import { today, validateSavings } from '../model/savings'

type Props = {
  record: V1SavingsRecord | null
  records: V1SavingsRecord[]
  busy: boolean
  error: string
  onEdit: (record: V1SavingsRecord) => void
  onSave: (input: V1SavingsInput) => void
  onClose: () => void
}

export function SavingsEditor({
  record,
  records,
  busy,
  error,
  onEdit,
  onSave,
  onClose,
}: Props) {
  const [date, setDate] = useState(record?.recorded_on ?? today())
  const [amount, setAmount] = useState(record?.amount.toString() ?? '')
  const [memo, setMemo] = useState(record?.memo ?? '')
  const [submitted, setSubmitted] = useState(false)
  const duplicate = records.find(
    (item) => item.recorded_on === date && item.id !== record?.id,
  )
  const issues = validateSavings(date, amount, memo)
  const errors = submitted ? issues : {}
  return (
    <Dialog
      open
      onOpenChange={(open) => {
        if (!open && !busy) onClose()
      }}
    >
      <DialogContent
        aria-describedby={undefined}
        className="max-h-[90dvh] overflow-y-auto"
      >
        <DialogHeader>
          <DialogTitle>{record ? '記録を編集' : '残高を記録'}</DialogTitle>
        </DialogHeader>
        <form
          noValidate
          onSubmit={(event) => {
            event.preventDefault()
            setSubmitted(true)
            if (duplicate || busy || Object.keys(issues).length) return
            onSave({
              recorded_on: date,
              amount: Number(amount),
              memo: memo.trim(),
            })
          }}
        >
          <fieldset
            disabled={busy}
            className="grid min-w-0 gap-5 text-sm font-medium"
          >
            <div className="grid gap-2">
              <label htmlFor="savings-date">記録日</label>
              <Input
                className="h-11"
                id="savings-date"
                type="date"
                value={date}
                aria-invalid={!!errors.date || !!duplicate}
                onChange={(e) => setDate(e.target.value)}
              />
              <FieldError>{errors.date}</FieldError>
              {duplicate && (
                <FieldError>
                  この日付には記録があります。
                  <button
                    type="button"
                    className="underline"
                    onClick={() => onEdit(duplicate)}
                  >
                    登録済みの記録を編集
                  </button>
                </FieldError>
              )}
            </div>
            <div className="grid gap-2">
              <label htmlFor="savings-amount">貯金残高（円）</label>
              <Input
                className="h-11 text-right tabular-nums md:text-lg"
                inputMode="numeric"
                id="savings-amount"
                placeholder="0"
                value={amount.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                aria-invalid={!!errors.amount}
                onChange={(e) =>
                  setAmount(
                    e.target.value.normalize('NFKC').replaceAll(',', ''),
                  )
                }
              />
              <FieldError>{errors.amount}</FieldError>
            </div>
            <div className="grid gap-2">
              <label htmlFor="savings-memo">
                メモ{' '}
                <span className="text-xs font-normal text-muted-foreground">
                  任意
                </span>
              </label>
              <textarea
                className="rounded-lg border border-input bg-transparent p-3 text-base font-normal aria-invalid:border-destructive md:text-sm"
                id="savings-memo"
                rows={3}
                placeholder="ボーナスの一部を貯金"
                value={memo}
                aria-invalid={!!errors.memo}
                onChange={(e) => setMemo(e.target.value)}
              />
              <FieldError>{errors.memo}</FieldError>
            </div>
            {error && <FieldError role="alert">{error}</FieldError>}
            <div className="flex justify-end gap-2">
              <Button
                type="button"
                size="lg"
                variant="outline"
                onClick={onClose}
              >
                キャンセル
              </Button>
              <Button size="lg" disabled={!!duplicate} type="submit">
                {busy ? '保存中…' : '保存する'}
              </Button>
            </div>
          </fieldset>
        </form>
      </DialogContent>
    </Dialog>
  )
}
