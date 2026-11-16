import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import { useEffect, useMemo, useState } from 'react'
import { getVocabularyApi } from '../../../api/vocabulary'
import {
	toVocabularyListItem,
	type VocabularyListFiltersState,
	type VocabularyListItem,
} from '../model/types'
import { useVocabularyStats } from './useVocabularyStats'
import { vocabularyQueryKeys } from './vocabularyQueryKeys'

const PAGE_SIZE = 20
const SEARCH_DEBOUNCE_MS = 300

// Поиск уходит на сервер, поэтому запрос отправляется после паузы в наборе
const useDebouncedValue = <T>(value: T, delay: number): T => {
	const [debounced, setDebounced] = useState(value)
	useEffect(() => {
		const timeout = setTimeout(() => setDebounced(value), delay)
		return () => clearTimeout(timeout)
	}, [value, delay])
	return debounced
}

export const useVocabularyList = (filters: VocabularyListFiltersState) => {
	const search = useDebouncedValue(filters.search.trim(), SEARCH_DEBOUNCE_MS)
	const queryFilters = useMemo(
		() => ({ search, bookId: filters.bookId, language: filters.language }),
		[search, filters.bookId, filters.language],
	)

	const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } = useInfiniteQuery({
		queryKey: vocabularyQueryKeys.list(queryFilters),
		queryFn: ({ pageParam }) =>
			getVocabularyApi({
				page: pageParam,
				pageSize: PAGE_SIZE,
				search: queryFilters.search || undefined,
				book: queryFilters.bookId === 'all' ? undefined : queryFilters.bookId,
				language: queryFilters.language === 'all' ? undefined : queryFilters.language,
			}),
		initialPageParam: 1,
		getNextPageParam: (lastPage, pages) => (lastPage.next ? pages.length + 1 : undefined),
		// При смене фильтра показываем прошлый список, пока не пришёл новый
		placeholderData: keepPreviousData,
	})

	const items = useMemo<VocabularyListItem[]>(
		() => data?.pages.flatMap((page) => page.results.map(toVocabularyListItem)) ?? [],
		[data],
	)

	const { stats } = useVocabularyStats()

	return {
		items,
		total: data?.pages[0]?.count ?? 0,
		stats,
		// Пустой словарь или пустой результат фильтра: текст выбирает VocabularyListState по isFiltered
		isEmpty: !isLoading && items.length === 0,
		isLoading,
		isFetchingMore: isFetchingNextPage,
		hasMore: Boolean(hasNextPage),
		loadMore: () => fetchNextPage(),
	}
}
