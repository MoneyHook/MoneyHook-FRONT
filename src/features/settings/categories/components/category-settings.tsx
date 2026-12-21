import { AlertCircle, Tags } from 'lucide-react'
import { useMemo, useState } from 'react'
import { toast } from 'sonner'

import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/shared/components/ui/accordion'
import {
  Alert,
  AlertDescription,
  AlertTitle,
} from '@/shared/components/ui/alert'
import { Button } from '@/shared/components/ui/button'
import { Card } from '@/shared/components/ui/card'
import { Checkbox } from '@/shared/components/ui/checkbox'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/shared/components/ui/select'
import { getCategoryPresentation } from '@/shared/lib/category-presentation'
import {
  readDefaultCategory,
  resolveDefaultCategory,
  saveDefaultCategory,
} from '@/shared/lib/default-category'
import { cn } from '@/shared/lib/utils'

import { SettingsSection } from '../../components/settings-section'
import { useCategorySettings } from '../api/use-category-settings'
import { CategorySettingsSkeleton } from './category-settings-skeleton'

function errorMessage(error: unknown) {
  return error instanceof Error
    ? error.message
    : 'カテゴリとサブカテゴリを取得できませんでした。'
}

export function CategorySettings({
  showHeader = true,
}: {
  showHeader?: boolean
}) {
  const { categoriesQuery, setVisibility } = useCategorySettings()
  const [pendingSubcategoryId, setPendingSubcategoryId] = useState<
    string | null
  >(null)
  const categories = useMemo(
    () =>
      categoriesQuery.data?.status === 200
        ? (categoriesQuery.data.data.category_list ?? [])
        : [],
    [categoriesQuery.data],
  )
  const [saved, setSaved] = useState(readDefaultCategory)
  const { categoryId, subcategoryId } = resolveDefaultCategory(
    categories,
    saved,
  )
  const subcategories =
    categories
      .find((category) => category.category_id === categoryId)
      ?.sub_category_list.filter((item) => item.enable) ?? []
  const changeDefault = (categoryId: string, subcategoryId: string) => {
    const next = { categoryId, subcategoryId }
    saveDefaultCategory(next)
    setSaved(next)
  }

  const changeVisibility = async (
    subcategoryId: string,
    enable: boolean,
    visibleSubcategoryCount: number,
  ) => {
    if (!enable && visibleSubcategoryCount <= 1) return

    setPendingSubcategoryId(subcategoryId)
    try {
      await setVisibility(subcategoryId, enable)
      if (!enable && saved?.subcategoryId === subcategoryId) {
        changeDefault(saved.categoryId, '')
      }
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : 'サブカテゴリの表示設定を保存できませんでした。',
      )
    } finally {
      setPendingSubcategoryId(null)
    }
  }

  return (
    <SettingsSection
      description="新しい取引の初期値と、入力時に表示するサブカテゴリを設定できます。"
      icon={Tags}
      showHeader={showHeader}
      title="カテゴリ・サブカテゴリ"
      titleId="category-settings-title"
    >
      {categoriesQuery.isPending ? <CategorySettingsSkeleton /> : null}

      {categoriesQuery.isError && !categoriesQuery.data ? (
        <div className="space-y-4">
          <Alert variant="destructive">
            <AlertCircle aria-hidden="true" />
            <AlertTitle>カテゴリを読み込めません</AlertTitle>
            <AlertDescription>
              {errorMessage(categoriesQuery.error)}
            </AlertDescription>
          </Alert>
          <Button
            onClick={() => void categoriesQuery.refetch()}
            size="lg"
            type="button"
            variant="outline"
          >
            もう一度試す
          </Button>
        </div>
      ) : null}

      {!categoriesQuery.isPending &&
      (!categoriesQuery.isError || categoriesQuery.data) ? (
        categories.length ? (
          <div className="space-y-3">
            <Card className="grid gap-4 rounded-xl border p-4 sm:grid-cols-2">
              <div className="min-w-0 space-y-2">
                <label
                  className="text-sm font-medium"
                  htmlFor="default-category"
                >
                  デフォルトのカテゴリ
                </label>
                <Select
                  disabled={pendingSubcategoryId !== null}
                  value={categoryId || 'none'}
                  onValueChange={(value) =>
                    changeDefault(value === 'none' ? '' : value, '')
                  }
                >
                  <SelectTrigger className="w-full" id="default-category">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">設定しない</SelectItem>
                    {categories.map((category) => (
                      <SelectItem
                        key={category.category_id}
                        value={category.category_id}
                      >
                        {category.category_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="min-w-0 space-y-2">
                <label
                  className="text-sm font-medium"
                  htmlFor="default-subcategory"
                >
                  デフォルトのサブカテゴリ
                </label>
                <Select
                  disabled={!categoryId || pendingSubcategoryId !== null}
                  value={subcategoryId || 'none'}
                  onValueChange={(value) =>
                    changeDefault(categoryId, value === 'none' ? '' : value)
                  }
                >
                  <SelectTrigger className="w-full" id="default-subcategory">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="none">設定しない</SelectItem>
                    {subcategories.map((item) => (
                      <SelectItem
                        key={item.sub_category_id}
                        value={item.sub_category_id}
                      >
                        {item.sub_category_name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
            </Card>
            <Accordion collapsible type="single">
              {categories.map((category) => {
                const categoryPresentation = getCategoryPresentation(
                  category.category_name,
                )
                const CategoryIcon = categoryPresentation.icon
                const visibleSubcategoryCount =
                  category.sub_category_list.filter(
                    (subcategory) => subcategory.enable,
                  ).length

                return (
                  <AccordionItem
                    className="overflow-hidden rounded-xl border not-last:mb-3 not-last:border-b"
                    key={category.category_id}
                    value={category.category_id}
                  >
                    <AccordionTrigger className="bg-muted/40 px-4 py-3 text-base hover:no-underline sm:px-5">
                      <span className="flex min-w-0 items-center gap-3">
                        <span
                          className={cn(
                            'flex size-8 shrink-0 items-center justify-center rounded-full',
                            categoryPresentation.iconClassName,
                          )}
                        >
                          <CategoryIcon aria-hidden="true" className="size-4" />
                        </span>
                        <span className="truncate">
                          {category.category_name}
                        </span>
                      </span>
                    </AccordionTrigger>
                    <AccordionContent className="pb-0">
                      {category.sub_category_list.length ? (
                        <ul className="divide-y">
                          {category.sub_category_list.map((subcategory) => {
                            const isLastVisibleSubcategory =
                              subcategory.enable &&
                              visibleSubcategoryCount === 1
                            return (
                              <li
                                className="flex min-h-14 items-center gap-3 px-4 py-3 sm:px-5"
                                key={subcategory.sub_category_id}
                              >
                                <span className="min-w-0 flex-1 truncate text-sm font-medium sm:text-base">
                                  {subcategory.sub_category_name}
                                </span>
                                <label
                                  className="flex shrink-0 cursor-pointer items-center gap-2 text-sm text-muted-foreground"
                                  htmlFor={`subcategory-${subcategory.sub_category_id}`}
                                >
                                  <Checkbox
                                    checked={subcategory.enable}
                                    disabled={
                                      pendingSubcategoryId !== null ||
                                      isLastVisibleSubcategory
                                    }
                                    id={`subcategory-${subcategory.sub_category_id}`}
                                    onCheckedChange={(checked) =>
                                      void changeVisibility(
                                        subcategory.sub_category_id,
                                        checked === true,
                                        visibleSubcategoryCount,
                                      )
                                    }
                                  />
                                  表示する
                                </label>
                              </li>
                            )
                          })}
                        </ul>
                      ) : (
                        <p className="px-4 py-5 text-sm text-muted-foreground sm:px-5">
                          サブカテゴリがありません。
                        </p>
                      )}
                    </AccordionContent>
                  </AccordionItem>
                )
              })}
            </Accordion>
          </div>
        ) : (
          <div className="rounded-xl border border-dashed px-4 py-8 text-center">
            <Tags
              aria-hidden="true"
              className="mx-auto mb-3 size-6 text-muted-foreground"
            />
            <p className="font-medium">カテゴリがありません</p>
          </div>
        )
      ) : null}
    </SettingsSection>
  )
}
