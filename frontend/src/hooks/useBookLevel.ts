import { skipToken, useQuery } from '@tanstack/react-query'
import { getBookApi } from '../api/books'
import { bookQueryKeys } from '../api/queryKeys'
import type { ApiBookDetail } from '../types/book'

const POLL_INTERVAL_MS = 2000

export const MIN_WORDS_FOR_LEVEL = 200

export type BookLevelStatus = 'detecting' | 'detected' | 'too-short' | 'failed'

const isTextParsing = (book: ApiBookDetail) =>
	book.textStatus === 'pending' || book.textStatus === 'processing'

const getLevelStatus = (book: ApiBookDetail | null): BookLevelStatus => {
	if (!book || isTextParsing(book)) return 'detecting'
	if (book.level) return 'detected'
	return book.textStatus === 'done' ? 'too-short' : 'failed'
}

export const useBookLevel = (book: ApiBookDetail | null) => {
	const { data } = useQuery({
		queryKey: bookQueryKeys.detail(book?.id ?? ''),
		queryFn: book ? () => getBookApi(book.id) : skipToken,
		initialData: book ?? undefined,
		refetchInterval: (query) =>
			query.state.data && isTextParsing(query.state.data) ? POLL_INTERVAL_MS : false,
	})

	const current = data ?? book
	const status = getLevelStatus(current)

	return { level: current?.level ?? '', status, isDetecting: status === 'detecting' }
}
