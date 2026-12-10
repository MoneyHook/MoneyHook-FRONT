import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'

import { createNewTransactionValues } from '../../model/new-transaction'
import { TransactionSelectionSheets } from './transaction-selection-sheets'

function renderSubcategorySelection() {
  const confirmNewSubcategory = vi.fn<(name: string) => void>()
  render(
    <TransactionSelectionSheets
      categories={[]}
      categorySelectionStep="subcategory"
      confirmNewSubcategory={confirmNewSubcategory}
      enabledSubcategories={[]}
      form={{ ...createNewTransactionValues(), categoryId: 'food' }}
      frequentTransactions={[]}
      isEdit={false}
      paymentTypeNames={new Map()}
      payments={[]}
      selectedCategory={{
        category_id: 'food',
        category_name: '食費',
        sub_category_list: [],
      }}
      selectCategory={vi.fn()}
      selectFrequentTransaction={vi.fn()}
      selectionSheet="category"
      setCategorySelectionStep={vi.fn()}
      setSelectionSheet={vi.fn()}
      setValue={vi.fn()}
    />,
  )
  return { confirmNewSubcategory }
}

describe('TransactionSelectionSheets', () => {
  it('replaces the new subcategory action with an inline input and register button', async () => {
    const user = userEvent.setup()
    const { confirmNewSubcategory } = renderSubcategorySelection()

    await user.click(
      screen.getByRole('button', { name: '新しいサブカテゴリを作成' }),
    )

    expect(
      screen.queryByRole('button', { name: '新しいサブカテゴリを作成' }),
    ).not.toBeInTheDocument()
    const input = screen.getByRole('textbox', { name: 'サブカテゴリ名' })
    expect(input).toHaveFocus()
    const registerButton = screen.getByRole('button', {
      name: 'サブカテゴリ名を確定',
    })
    expect(registerButton).toBeVisible()
    expect(input.parentElement).toContainElement(registerButton)

    await user.type(input, ' カフェ ')
    await user.click(registerButton)
    expect(confirmNewSubcategory).toHaveBeenCalledExactlyOnceWith('カフェ')
  })

  it('shows the subcategory validation error below the inline input', async () => {
    const user = userEvent.setup()
    const { confirmNewSubcategory } = renderSubcategorySelection()

    await user.click(
      screen.getByRole('button', { name: '新しいサブカテゴリを作成' }),
    )

    await user.click(
      screen.getByRole('button', { name: 'サブカテゴリ名を確定' }),
    )

    expect(screen.getByText('サブカテゴリ名を入力してください')).toBeVisible()
    expect(confirmNewSubcategory).not.toHaveBeenCalled()
  })
})
