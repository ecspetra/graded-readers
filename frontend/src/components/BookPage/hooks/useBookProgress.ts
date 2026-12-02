import { EMPTY_BOOK_DATA, getBookData, useReaderStore } from '../../../store/useReaderStore'

export const useBookProgress = (bookId: string) => {
	const userId = useReaderStore((state) => state.userId)
	const progressMap = useReaderStore((state) => state.progressMap)
	return userId ? getBookData(progressMap, bookId) : EMPTY_BOOK_DATA
}
