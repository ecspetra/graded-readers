import { skipToken, useQuery } from '@tanstack/react-query'
import { getBookApi } from '../api/books'
import { bookQueryKeys } from '../api/queryKeys'
import { type ApiBookDetail } from '../types/book'

const POLL_INTERVAL_MS = 2000

const isTextParsing = (book: ApiBookDetail) =>
	book.textStatus === 'pending' || book.textStatus === 'processing'

export const useBookLevel = (book: ApiBookDetail | null) => {
	const { data } = useQuery({
		queryKey: bookQueryKeys.detail(book?.id ?? ''),
		queryFn: book ? () => getBookApi(book.id) : skipToken,
		initialData: book ?? undefined,
		refetchInterval: (query) =>
			query.state.data && isTextParsing(query.state.data) ? POLL_INTERVAL_MS : false,
	})

	const current = data ?? book
	return {
		level: current?.level ?? '',
		isDetecting: current ? isTextParsing(current) : false,
	}
}
