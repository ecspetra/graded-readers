import { useQuery } from '@tanstack/react-query'
import { getBooksApi } from '../api/books'
import { type BookListItem, type GetBooksParams } from '../types/book'

const EMPTY_BOOKS: BookListItem[] = []

export const useBooks = (params: GetBooksParams = {}) => {
	const { data, isLoading, isError } = useQuery({
		queryKey: ['books', params],
		queryFn: () => getBooksApi(params),
	})

	return {
		books: data?.data ?? EMPTY_BOOKS,
		meta: data?.meta,
		isLoading,
		isError,
	}
}
