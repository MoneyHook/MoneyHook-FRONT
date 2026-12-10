import { FileUp, LoaderCircle } from 'lucide-react'

import { FieldError } from '@/shared/components/field-error'
import { Card } from '@/shared/components/ui/card'
import { Input } from '@/shared/components/ui/input'
import { RadioGroup, RadioGroupItem } from '@/shared/components/ui/radio-group'
import { cn } from '@/shared/lib/utils'

import type { ImportSign } from '../model/csv-import'

export function CsvImportSetup({
  error,
  file,
  importing,
  onParseFile,
  onSignChange,
  sign,
}: {
  error?: string
  file: File | null
  importing: boolean
  onParseFile: (file: File) => void
  onSignChange: (sign: ImportSign) => void
  sign: ImportSign | undefined
}) {
  return (
    <div className="grid gap-5 self-start">
      <Card className="grid gap-4 p-5">
        <RadioGroup
          aria-label="取引種別"
          className="grid grid-cols-2 rounded-2xl bg-muted p-0.5 sm:p-1.5"
          onValueChange={(value) => onSignChange(value as ImportSign)}
          value={sign}
        >
          {[
            { sign: 'expense' as const, label: '支出' },
            { sign: 'income' as const, label: '収入' },
          ].map((item) => {
            const isSelected = sign === item.sign
            return (
              <div className="relative" key={item.sign}>
                <RadioGroupItem
                  className="peer sr-only"
                  id={`csv-import-sign-${item.sign}`}
                  value={item.sign}
                />
                <label
                  className={cn(
                    'flex min-h-10 cursor-pointer items-center justify-center rounded-xl px-3 text-sm font-semibold transition-colors peer-focus-visible:ring-3 peer-focus-visible:ring-ring/50 sm:min-h-12 sm:px-4 sm:text-base',
                    isSelected
                      ? item.sign === 'expense'
                        ? 'bg-card text-expense shadow-sm'
                        : 'bg-card text-income shadow-sm'
                      : 'text-muted-foreground hover:text-foreground',
                  )}
                  htmlFor={`csv-import-sign-${item.sign}`}
                >
                  {item.label}
                </label>
              </div>
            )
          })}
        </RadioGroup>
      </Card>
      <label
        className={cn(
          'grid min-h-36 cursor-pointer place-items-center rounded-2xl border-2 border-dashed bg-muted/20 p-5 text-center transition-colors focus-within:ring-2 focus-within:ring-ring/50 hover:bg-muted/45',
          error && 'border-destructive',
        )}
        onDragOver={(event) => event.preventDefault()}
        onDrop={(event) => {
          event.preventDefault()
          const droppedFile = event.dataTransfer.files[0]
          if (droppedFile && !importing) onParseFile(droppedFile)
        }}
      >
        <Input
          accept=".csv,text/csv"
          aria-describedby={error ? 'csv-file-error' : undefined}
          aria-invalid={error ? true : undefined}
          className="sr-only"
          disabled={importing}
          onChange={(event) => {
            const selectedFile = event.target.files?.[0]
            if (selectedFile) onParseFile(selectedFile)
          }}
          type="file"
        />
        <span>
          <FileUp className="mx-auto size-7 text-muted-foreground" />
          <span className="mt-2 block font-medium">
            {file ? '別のCSVを選択' : 'CSVをドラッグ&ドロップ'}
          </span>
          <span className="mt-1 block text-sm text-muted-foreground">
            またはファイルを選択（5MBまで）
          </span>
        </span>
      </label>
      <FieldError className="-mt-3" id="csv-file-error" role="alert">
        {error}
      </FieldError>
      {importing ? (
        <p className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <LoaderCircle className="size-4 animate-spin" />
          CSVを解析しています...
        </p>
      ) : null}
    </div>
  )
}
