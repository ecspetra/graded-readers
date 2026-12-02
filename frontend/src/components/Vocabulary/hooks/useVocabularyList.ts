import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { getNextPageParam } from '../../../api/pagination'
import { getVocabularyApi } from '../../../api/vocabulary'
import { toVocabularyListItem, type VocabularyListFiltersState } from '../model/types'
import { useVocabularyStats } from './useVocabularyStats'
import { vocabularyQueryKeys } from './vocabularyQueryKeys'

const PAGE_SIZE = 20

export const useVocabularyList = ({ bookId, language }: VocabularyListFiltersState) => {
	const { data, isLoading, isFetchingNextPage, hasNextPage, fetchNextPage } = useInfiniteQuery({
		queryKey: vocabularyQueryKeys.list({ bookId, language }),
		queryFn: ({ pageParam }) =>
			getVocabularyApi({
				page: pageParam,
				pageSize: PAGE_SIZE,
				book: bookId || undefined,
				language: language || undefined,
			}),
		initialPageParam: 1,
		getNextPageParam,
		placeholderData: keepPreviousData,
	})

	const items = useMemo(
		() => data?.pages.flatMap((page) => page.results.map(toVocabularyListItem)) ?? [],
		[data],
	)
	const { stats } = useVocabularyStats()

	return {
		items,
		total: data?.pages[0]?.count ?? 0,
		stats,
		isEmpty: !isLoading && items.length === 0,
		isLoading,
		isFetchingMore: isFetchingNextPage,
		hasMore: hasNextPage,
		loadMore: () => {
			if (!isFetchingNextPage) void fetchNextPage()
		},
	}
}
