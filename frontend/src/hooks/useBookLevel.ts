import { skipToken, useQuery } from '@tanstack/react-query'
import { getBookApi } from '../api/books'
import { bookQueryKeys } from '../api/queryKeys'
import { type ApiBookDetail } from '../types/book'

const POLL_INTERVAL_MS = 2000

// MIN_WORDS in books/level_detection.py: shorter texts get no level
export const MIN_WORDS_FOR_LEVEL = 200

export type BookLevelStatus =
	| 'detecting'
	| 'detected'
	// The text was read, but it's too short to judge the level
	| 'too-short'
	// The text itself couldn't be read
	| 'failed'

const isTextParsing = (book: ApiBookDetail) =>
	book.textStatus === 'pending' || book.textStatus === 'processing'

const getLevelStatus = (book: ApiBookDetail | null): BookLevelStatus => {
	if (!book || isTextParsing(book)) return 'detecting'
	if (book.level) return 'detected'
	return book.textStatus === 'done' ? 'too-short' : 'failed'
}

// The original's level is detected on the server once the book's text is
// parsed; the book is refetched until then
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
	return {
		level: current?.level ?? '',
		status,
		isDetecting: status === 'detecting',
	}
}
