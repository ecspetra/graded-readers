import { useQuery } from '@tanstack/react-query'
import { getBookApi } from '../api/books'
import { type ApiBookDetail } from '../types/book'

const POLL_INTERVAL_MS = 2000

const isTextParsing = (book: ApiBookDetail) =>
	book.textStatus === 'pending' || book.textStatus === 'processing'

// Уровень оригинала определяется на сервере, когда разобран текст книги.
// Пока разбор идёт, книга перезапрашивается
export const useBookLevel = (book: ApiBookDetail | null) => {
	const { data } = useQuery({
		queryKey: ['book', book?.id],
		queryFn: () => getBookApi(book!.id),
		enabled: Boolean(book),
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
