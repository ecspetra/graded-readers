import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import { getBooksApi } from '../api/books'
import { getNextPageParam } from '../api/pagination'
import { bookQueryKeys } from '../api/queryKeys'
import type { BooksListFiltersState } from '../components/Books/model/types'
import type { BOOKS_LIST_TYPES } from '../types/book'
import { useDebouncedValue } from './useDebouncedValue'

const PAGE_SIZE = 12
const SEARCH_DEBOUNCE_MS = 300

interface UseBooksQueryParams extends BooksListFiltersState {
	listType: BOOKS_LIST_TYPES
	startPage: number
}

export const useBooksQuery = ({
	listType,
	startPage,
	language,
	level,
	genre,
	search,
}: UseBooksQueryParams) => {
	const debouncedSearch = useDebouncedValue(search.trim(), SEARCH_DEBOUNCE_MS)
	const params = { list: listType, language, level, tag: genre, search: debouncedSearch }

	const { data, isLoading, isFetchingNextPage, isError, hasNextPage, fetchNextPage } =
		useInfiniteQuery({
			queryKey: bookQueryKeys.list(params, startPage),
			queryFn: ({ pageParam }) => getBooksApi({ ...params, page: pageParam, pageSize: PAGE_SIZE }),
			initialPageParam: startPage,
			getNextPageParam,
			placeholderData: keepPreviousData,
		})

	const loadMore = () => {
		if (!isFetchingNextPage) void fetchNextPage()
	}

	return {
		books: data?.pages.flatMap((page) => page.results) ?? [],
		total: data?.pages[0]?.count ?? 0,
		isLoading: isLoading || isFetchingNextPage,
		isError,
		hasNextPage,
		nextPage: startPage + (data?.pages.length ?? 1),
		loadMore,
	}
}
