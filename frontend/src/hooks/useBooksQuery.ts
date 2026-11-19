import { keepPreviousData, useInfiniteQuery } from '@tanstack/react-query'
import { useEffect, useState } from 'react'
import { getBooksApi } from '../api/books'
import { type BOOKS_LIST_TYPES } from '../types/book'

const PAGE_SIZE = 12 // StandardResultsSetPagination.page_size на бэкенде
const SEARCH_DEBOUNCE_MS = 300

interface UseBooksQueryParams {
	listType: BOOKS_LIST_TYPES
	language: string
	level: string
	genre: string
	search: string
}

// Поиск уходит на сервер, поэтому запрос отправляется после паузы в наборе
const useDebouncedValue = <T>(value: T, delay: number): T => {
	const [debounced, setDebounced] = useState(value)
	useEffect(() => {
		const timeout = setTimeout(() => setDebounced(value), delay)
		return () => clearTimeout(timeout)
	}, [value, delay])
	return debounced
}

export const useBooksQuery = ({ listType, language, level, genre, search }: UseBooksQueryParams) => {
	const debouncedSearch = useDebouncedValue(search.trim(), SEARCH_DEBOUNCE_MS)
	const params = { list: listType, language, level, tag: genre, search: debouncedSearch }

	const { data, isLoading, isFetchingNextPage, isError, hasNextPage, fetchNextPage } =
		useInfiniteQuery({
			queryKey: ['books', 'list', params],
			queryFn: ({ pageParam }) => getBooksApi({ ...params, page: pageParam, pageSize: PAGE_SIZE }),
			initialPageParam: 1,
			getNextPageParam: (lastPage, pages) => (lastPage.next ? pages.length + 1 : undefined),
			// При смене фильтра показываем прошлый список, пока не пришёл новый
			placeholderData: keepPreviousData,
		})

	const books = data?.pages.flatMap((page) => page.results) ?? []

	const loadMore = () => {
		if (!isFetchingNextPage) fetchNextPage()
	}

	return {
		books,
		total: data?.pages[0]?.count ?? 0,
		isLoading: isLoading || isFetchingNextPage,
		isError,
		hasNextPage,
		loadMore,
	}
}
