import {
	type BookData,
	EMPTY_BOOK_DATA,
	getBookData,
	useReaderStore,
} from '../../../store/useReaderStore'

export const useBookProgress = (bookId: string) => {
	const userId = useReaderStore((s) => s.userId)
	const progressMap = useReaderStore((s) => s.progressMap)

	const bookProgress: BookData = userId ? getBookData(progressMap, bookId) : EMPTY_BOOK_DATA

	return { bookProgress }
}
