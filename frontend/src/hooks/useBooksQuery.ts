import { useInfiniteQuery } from '@tanstack/react-query'
import { getBooksApi } from '../api/books'
import { type BOOKS_LIST_TYPES, type BookListItem, type PaginatedResponse } from '../types/book'

const PAGE_SIZE = 12

interface UseBooksQueryParams {
	listType: BOOKS_LIST_TYPES
	language: string
	level: string
	genre: string
	search: string
}

const fetchBooksPage = async (page: number): Promise<PaginatedResponse<BookListItem>> => {
	const res = await getBooksApi({ page, perPage: PAGE_SIZE })

	return {
		...res,
		data: res.data.map((book) => ({ ...book, languages: [book.language] })),
	}
}

export const useBooksQuery = (params: UseBooksQueryParams) => {
	const { data, isLoading, isFetchingNextPage, isError, hasNextPage, fetchNextPage } =
		useInfiniteQuery({
			queryKey: ['books', 'infinite', params],
			queryFn: ({ pageParam }) => fetchBooksPage(pageParam),
			initialPageParam: 1,
			getNextPageParam: ({ meta }) =>
				meta.currentPage < meta.lastPage ? meta.currentPage + 1 : undefined,
		})

	const books = data?.pages.flatMap((page) => page.data) ?? []

	const loadMore = () => {
		if (!isFetchingNextPage) fetchNextPage()
	}

	return {
		books,
		total: data?.pages[0]?.meta.total ?? 0,
		isLoading: isLoading || isFetchingNextPage,
		isError,
		hasNextPage,
		loadMore,
	}
}
