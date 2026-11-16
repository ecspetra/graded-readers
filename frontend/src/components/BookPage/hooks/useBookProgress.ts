import { type BookData, EMPTY_BOOK_DATA, getBookData, useReaderStore } from '../../../store/useReaderStore'

// Exposes the full useReaderStore surface for this book (not just what the
// page currently renders) so reading-session features (start/stop session,
// live progress updates) can be wired up here later without another pass
// through the store. Saved words live on the server: see useBookVocabulary.
export const useBookProgress = (bookId: string | undefined) => {
	const { userId, openBook, setPosition, startSession, stopSession, progressMap } =
		useReaderStore()

	const bookProgress: BookData =
		userId && bookId ? getBookData(progressMap, bookId) : EMPTY_BOOK_DATA

	return {
		bookProgress,
		openBook,
		setPosition,
		startSession,
		stopSession,
	}
}
