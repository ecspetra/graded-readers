import { skipToken, useQuery } from '@tanstack/react-query'
import { getBookApi } from '../api/books'
import { bookQueryKeys } from '../api/queryKeys'

export const useBookQuery = (bookId: string | null | undefined) =>
	useQuery({
		queryKey: bookQueryKeys.detail(bookId ?? ''),
		queryFn: bookId ? () => getBookApi(bookId) : skipToken,
		staleTime: 60_000,
		retry: false,
	})
