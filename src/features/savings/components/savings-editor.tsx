import { CalendarDays } from 'lucide-react'
import { useState } from 'react'
import { ja } from 'react-day-picker/locale'

import type {
  V1SavingsInput,
  V1SavingsRecord,
} from '@/shared/api/generated/model'
import { FieldError } from '@/shared/components/field-error'
import { Button } from '@/shared/components/ui/button'
import { Calendar } from '@/shared/components/ui/calendar'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/shared/components/ui/dialog'
import { Input } from '@/shared/components/ui/input'
import { Label } from '@/shared/components/ui/label'
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/shared/components/ui/popover'
import { Textarea } from '@/shared/components/ui/textarea'

import { formatLocalDate, validateSavings } from '../model/savings'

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
  const [selectedDate, setSelectedDate] = useState(() =>
    record ? new Date(record.recorded_on + 'T00:00:00') : new Date(),
  )
  const date = formatLocalDate(selectedDate)
  const [calendarOpen, setCalendarOpen] = useState(false)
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
              <Label id="savings-date-label" htmlFor="savings-date">
                記録日
              </Label>
              <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
                <PopoverTrigger asChild>
                  <Button
                    id="savings-date"
                    aria-labelledby="savings-date-label savings-date"
                    type="button"
                    variant="outline"
                    className="h-11 w-full justify-between border-input tabular-nums"
                    aria-invalid={!!errors.date || !!duplicate}
                    aria-describedby={
                      errors.date || duplicate
                        ? 'savings-date-error'
                        : undefined
                    }
                  >
                    {selectedDate.toLocaleDateString('ja-JP', {
                      dateStyle: 'long',
                    })}
                    <CalendarDays
                      aria-hidden
                      className="text-muted-foreground"
                    />
                  </Button>
                </PopoverTrigger>
                <PopoverContent
                  align="start"
                  collisionPadding={8}
                  onOpenAutoFocus={(event) => {
                    if (!(event.target instanceof HTMLElement)) return
                    const selected =
                      event.target.querySelector<HTMLButtonElement>(
                        'button[data-selected-single="true"]',
                      )
                    if (selected) {
                      event.preventDefault()
                      selected.focus()
                    }
                  }}
                  className="max-h-(--radix-popover-content-available-height) w-fit overflow-y-auto p-0"
                >
                  <Calendar
                    aria-label="記録日を選択"
                    mode="single"
                    required
                    locale={ja}
                    defaultMonth={selectedDate}
                    selected={selectedDate}
                    startMonth={new Date('0001-01-01T00:00:00')}
                    endMonth={new Date(9999, 11, 31)}
                    onSelect={(day) => {
                      setSelectedDate(day)
                      setCalendarOpen(false)
                    }}
                  />
                </PopoverContent>
              </Popover>
              {duplicate ? (
                <FieldError id="savings-date-error">
                  この日付には記録があります。
                  <Button
                    variant="link"
                    type="button"
                    className="h-auto p-0 text-xs text-inherit underline"
                    onClick={() => onEdit(duplicate)}
                  >
                    登録済みの記録を編集
                  </Button>
                </FieldError>
              ) : (
                <FieldError id="savings-date-error">{errors.date}</FieldError>
              )}
            </div>
            <div className="grid gap-2">
              <Label htmlFor="savings-amount">貯金残高（円）</Label>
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
              <Label htmlFor="savings-memo">
                メモ{' '}
                <span className="text-xs font-normal text-muted-foreground">
                  任意
                </span>
              </Label>
              <Textarea
                className="min-h-20 font-normal"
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
