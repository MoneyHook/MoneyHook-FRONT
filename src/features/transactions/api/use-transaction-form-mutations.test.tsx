import {
  QueryClient,
  QueryClientProvider,
  QueryObserver,
} from '@tanstack/react-query'
import { act, renderHook, waitFor } from '@testing-library/react'
import { http, HttpResponse } from 'msw'
import type { ReactNode } from 'react'
import { beforeEach, describe, expect, it, vi } from 'vitest'

import { getGetCategoryWithSubCategoryListQueryKey } from '@/shared/api/generated/category/category'
import { getGetPaymentResourcesQueryKey } from '@/shared/api/generated/payment/payment'
import {
  getGetFrequentTransactionNamesQueryKey,
  getGetTimelineDataQueryKey,
  getGetV1TransactionQueryKey,
} from '@/shared/api/generated/transaction/transaction'
import {
  CATEGORY_REFERENCE_CACHE_KEY,
  CATEGORY_REFERENCE_CACHE_VERSION,
} from '@/shared/lib/category-reference-cache'
import {
  createPersistedQueryKey,
  readPersistedQueryData,
  writePersistedQueryData,
  writePersistedUserData,
} from '@/shared/lib/persisted-user-data'
import { server } from '@/test/msw/server'

import { createNewTransactionValues } from '../model/new-transaction'
import { useTransactionFormMutations } from './use-transaction-form-mutations'

vi.mock('@/shared/config/environment', () => ({
  getEnvironment: () => ({ apiBaseUrl: 'http://api.test' }),
}))
vi.mock('@/shared/lib/firebase', () => ({
  getFirebaseAuth: () => ({
    currentUser: { getIdToken: async () => 'test-token' },
  }),
}))

beforeEach(() => {
  localStorage.clear()
  server.use(
    http.post('http://api.test/api/v1/transactions', () =>
      HttpResponse.json(
        { transaction: { transaction_id: '9007199254740993' } },
        { status: 201 },
      ),
    ),
    http.patch('http://api.test/api/v1/transactions/42', () =>
      HttpResponse.json({
        transaction: {},
        previous_transaction_date: '2026-08-28',
      }),
    ),
    http.delete(
      'http://api.test/api/v1/transactions/42',
      () => new HttpResponse(null, { status: 204 }),
    ),
  )
})

describe('transaction mutation cache refresh', () => {
  it('does not refetch family references or suggestions on create, fetching suggestions when next observed', async () => {
    const queryClient = new QueryClient()
    const familyQueryFn = vi.fn(async () => ['family'])
    const suggestionsQueryFn = vi.fn(async () => ['new suggestion'])
    const suggestionsKey = getGetFrequentTransactionNamesQueryKey({
      limit: 100,
    })
    const familyObserver = new QueryObserver(queryClient, {
      queryKey: ['households', 'family-1', 'settings'],
      queryFn: familyQueryFn,
      initialData: ['family'],
      staleTime: Infinity,
    })
    const suggestionsOptions = {
      queryKey: suggestionsKey,
      queryFn: suggestionsQueryFn,
      initialData: ['cached suggestion'],
      staleTime: Infinity,
    }
    const suggestionsObserver = new QueryObserver(
      queryClient,
      suggestionsOptions,
    )
    const unsubscribeFamily = familyObserver.subscribe(() => {})
    const unsubscribeSuggestions = suggestionsObserver.subscribe(() => {})
    const { result, unmount } = renderHook(
      () => useTransactionFormMutations(),
      {
        wrapper: ({ children }: { children: ReactNode }) => (
          <QueryClientProvider client={queryClient}>
            {children}
          </QueryClientProvider>
        ),
      },
    )
    let unsubscribeNext = () => {}
    try {
      await act(async () => {
        const id = await result.current.create({
          ...createNewTransactionValues(new Date(2026, 9, 1)),
          transactionName: 'ランチ',
          amount: '1200',
          categoryId: '10',
          subcategoryId: '11',
        })
        expect(id).toBe('9007199254740993')
      })
      expect(familyQueryFn).not.toHaveBeenCalled()
      expect(suggestionsQueryFn).not.toHaveBeenCalled()
      expect(queryClient.getQueryState(suggestionsKey)?.isInvalidated).toBe(
        true,
      )
      unsubscribeSuggestions()

      const nextObserver = new QueryObserver(queryClient, suggestionsOptions)
      unsubscribeNext = nextObserver.subscribe(() => {})
      await waitFor(() => {
        expect(queryClient.getQueryData(suggestionsKey)).toEqual([
          'new suggestion',
        ])
      })
      expect(suggestionsQueryFn).toHaveBeenCalledOnce()
    } finally {
      unsubscribeNext()
      unsubscribeFamily()
      unsubscribeSuggestions()
      unmount()
      queryClient.clear()
    }
  })

  it.each(['create', 'update', 'create-subcategory'] as const)(
    '%s remains saving until dependent queries finish refreshing',
    async (operation) => {
      const queryClient = new QueryClient()
      let finishRefresh!: (value: string[]) => void
      const refresh = new Promise<string[]>((resolve) => {
        finishRefresh = resolve
      })
      const queryKey =
        operation === 'create-subcategory'
          ? getGetCategoryWithSubCategoryListQueryKey()
          : operation === 'update'
            ? getGetV1TransactionQueryKey('42')
            : ['/api/v1/transactions', { month: '2026-09-01', sharing: 'all' }]
      const queryFn = vi.fn(() => refresh)
      const observer = new QueryObserver(queryClient, {
        queryKey,
        queryFn,
        initialData: [] as string[],
        staleTime: Infinity,
      })
      const unsubscribe = observer.subscribe(() => {})
      const { result } = renderHook(() => useTransactionFormMutations(), {
        wrapper: ({ children }: { children: ReactNode }) => (
          <QueryClientProvider client={queryClient}>
            {children}
          </QueryClientProvider>
        ),
      })
      const values = {
        ...createNewTransactionValues(new Date(2026, 8, 1)),
        transactionName: 'ランチ',
        amount: '1200',
        categoryId: '10',
        subcategoryId: operation === 'create-subcategory' ? '' : '11',
        subcategoryName: operation === 'create-subcategory' ? 'カフェ' : '',
      }
      const completed = vi.fn()
      let saving!: Promise<void>
      try {
        act(() => {
          saving = (
            operation === 'update'
              ? result.current.update('42', values)
              : result.current.create(values)
          ).then(completed)
        })

        await waitFor(() => {
          expect(queryFn).toHaveBeenCalledOnce()
          expect(result.current.isSaving).toBe(true)
        })
        expect(completed).not.toHaveBeenCalled()

        await act(async () => {
          finishRefresh([])
          await saving
        })
        await waitFor(() => expect(result.current.isSaving).toBe(false))
        expect(completed).toHaveBeenCalledOnce()
      } finally {
        finishRefresh([])
        unsubscribe()
        queryClient.clear()
      }
    },
  )

  it.each(['create', 'update'] as const)(
    '%s releases the saving state after an API failure without refreshing caches',
    async (operation) => {
      server.use(
        http.post('http://api.test/api/v1/transactions', () =>
          HttpResponse.json({}, { status: 500 }),
        ),
        http.patch('http://api.test/api/v1/transactions/42', () =>
          HttpResponse.json({}, { status: 500 }),
        ),
      )
      const queryClient = new QueryClient()
      const invalidate = vi.spyOn(queryClient, 'invalidateQueries')
      const { result } = renderHook(() => useTransactionFormMutations(), {
        wrapper: ({ children }: { children: ReactNode }) => (
          <QueryClientProvider client={queryClient}>
            {children}
          </QueryClientProvider>
        ),
      })
      const values = createNewTransactionValues(new Date(2026, 8, 1))

      await act(async () => {
        await expect(
          operation === 'update'
            ? result.current.update('42', values)
            : result.current.create(values),
        ).rejects.toThrow()
      })
      await waitFor(() => expect(result.current.isSaving).toBe(false))
      expect(invalidate).not.toHaveBeenCalled()
    },
  )

  it.each(['create', 'update', 'remove'] as const)(
    '%s refreshes transaction-dependent data without invalidating settings or the household list',
    async (operation) => {
      const queryClient = new QueryClient()
      const dependentKeys = [
        getGetTimelineDataQueryKey({ month: '2026-08-01' }),
        getGetTimelineDataQueryKey({ month: '2026-09-01' }),
        ['/api/transaction/getHome', { month: '2026-09-01' }],
        [
          '/api/v1/analytics/overview',
          { start_date: '2026-04-01', end_date: '2026-09-30' },
        ],
        ['/api/v1/analytics/categories'],
        ['/api/v1/analytics/fixed'],
        ['/api/v1/analytics/payments'],
        getGetFrequentTransactionNamesQueryKey({ limit: 20 }),
        getGetFrequentTransactionNamesQueryKey({ limit: 100 }),
        ['households', 'entries', 'family-1', '2026-09', 'complete'],
      ]
      const familyReferencesKey = ['households', 'family-1', 'settings']
      const paymentKey = getGetPaymentResourcesQueryKey()
      const unchangedKeys = [
        paymentKey,
        ['/api/v1/settings'],
        ['households'],
        ['households', 'family-1', 'invites'],
      ]
      const detailKey = getGetV1TransactionQueryKey('42')
      for (const queryKey of [
        ...dependentKeys,
        ...unchangedKeys,
        familyReferencesKey,
        detailKey,
      ])
        queryClient.setQueryData(queryKey, { cached: true })
      const persistedKey = createPersistedQueryKey('home-overview', {
        month: '2026-09-01',
      })
      writePersistedQueryData(persistedKey, 1, { amount: 100 })
      const { result } = renderHook(() => useTransactionFormMutations(), {
        wrapper: ({ children }: { children: ReactNode }) => (
          <QueryClientProvider client={queryClient}>
            {children}
          </QueryClientProvider>
        ),
      })
      const values = {
        ...createNewTransactionValues(new Date(2026, 8, 1)),
        transactionName: 'ランチ',
        amount: '1200',
        categoryId: '10',
        subcategoryId: '11',
      }
      await act(async () => {
        if (operation === 'create') await result.current.create(values)
        if (operation === 'update') await result.current.update('42', values)
        if (operation === 'remove') await result.current.remove('42')
      })
      for (const key of dependentKeys)
        expect(queryClient.getQueryState(key)?.isInvalidated).toBe(true)
      for (const key of unchangedKeys)
        expect(queryClient.getQueryState(key)?.isInvalidated).toBe(false)
      expect(
        queryClient.getQueryState(familyReferencesKey)?.isInvalidated,
      ).toBe(operation !== 'create')
      expect(
        readPersistedQueryData(
          persistedKey,
          1,
          (value): value is object =>
            typeof value === 'object' && value !== null,
        ),
      ).toBeNull()
      if (operation === 'update')
        expect(queryClient.getQueryState(detailKey)?.isInvalidated).toBe(true)
      if (operation === 'remove')
        expect(queryClient.getQueryData(detailKey)).toBeUndefined()
    },
  )

  it('sends a new subcategory name and refreshes category references', async () => {
    let requestBody: unknown
    server.use(
      http.post('http://api.test/api/v1/transactions', async ({ request }) => {
        requestBody = await request.json()
        return HttpResponse.json({ transaction: {} }, { status: 201 })
      }),
    )
    const queryClient = new QueryClient()
    const categoryKey = getGetCategoryWithSubCategoryListQueryKey()
    queryClient.setQueryData(categoryKey, { cached: true })
    writePersistedUserData(
      CATEGORY_REFERENCE_CACHE_KEY,
      CATEGORY_REFERENCE_CACHE_VERSION,
      { category_list: [] },
    )
    const { result } = renderHook(() => useTransactionFormMutations(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={queryClient}>
          {children}
        </QueryClientProvider>
      ),
    })

    await act(async () => {
      await result.current.create({
        ...createNewTransactionValues(new Date(2026, 8, 25)),
        transactionName: 'コーヒー',
        amount: '500',
        categoryId: '10',
        subcategoryName: '  カフェ  ',
      })
    })

    expect(requestBody).toMatchObject({
      transaction: {
        category_id: '10',
        sub_category_name: 'カフェ',
      },
    })
    expect(
      (requestBody as { transaction: Record<string, unknown> }).transaction,
    ).not.toHaveProperty('sub_category_id')
    expect(queryClient.getQueryState(categoryKey)?.isInvalidated).toBe(true)
    expect(localStorage.getItem(CATEGORY_REFERENCE_CACHE_KEY)).toBeNull()
  })
})
