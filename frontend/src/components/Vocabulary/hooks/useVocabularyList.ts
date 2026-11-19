import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { getVocabularyApi } from '../../../api/vocabulary'
import {
	toVocabularyListItem,
	type VocabularyListFiltersState,
	type VocabularyListItem,
} from '../model/types'
import { useVocabularyStats } from './useVocabularyStats'
import { vocabularyQueryKeys } from './vocabularyQueryKeys'

const PAGE_SIZE = 20
export const useVocabularyList = (filters: VocabularyListFiltersState) => {
	const queryFilters = useMemo(
		() => ({ bookId: filters.bookId, language: filters.language }),
		[filters.bookId, filters.language],
	)

	const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } = useInfiniteQuery({
		queryKey: vocabularyQueryKeys.list(queryFilters),
		queryFn: ({ pageParam }) =>
			getVocabularyApi({
				page: pageParam,
				pageSize: PAGE_SIZE,
				book: queryFilters.bookId || undefined,
				language: queryFilters.language || undefined,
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
