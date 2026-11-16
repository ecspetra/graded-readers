import { useQuery } from '@tanstack/react-query'
import { getBookApi } from '../api/books'

// Книга по id с кэшем react-query: читалка и шапка берут из одного запроса
export const useBookQuery = (bookId: string | null | undefined) =>
	useQuery({
		queryKey: ['book', bookId],
		queryFn: () => getBookApi(bookId!),
		enabled: Boolean(bookId),
		staleTime: 60_000,
		retry: false,
	})
