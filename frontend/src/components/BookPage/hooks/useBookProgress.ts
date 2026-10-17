import { type BookData, useReaderStore } from '../../../store/useReaderStore'
import { type VocabularyListItem } from '../../Vocabulary/model/types'
import { type BookDetailItem } from '../../../types/book'

// Exposes the full useReaderStore surface for this book (not just what the
// page currently renders) so reading-session features (start/stop session,
// live progress updates) can be wired up here later without another pass
// through the store.
export const useBookProgress = (bookId: string | undefined, book: BookDetailItem | null) => {
	const { userId, openBook, setProgress, startSession, stopSession, progressMap, removeWord } =
		useReaderStore()

	const bookProgress: BookData =
		userId && bookId
			? (progressMap[bookId] ?? {
					progress: 0,
					currentPage: 0,
					newWords: [],
				})
			: {
					progress: 0,
					currentPage: 0,
					newWords: [],
				}

	const vocabularyWords: VocabularyListItem[] = bookProgress.newWords.map((w) => ({
		word: w.word,
		sentence: w.sentence,
		bookId: bookId ?? '',
		bookName: book?.title ?? '',
		language: book?.language ?? 'en',
	}))

	return {
		bookProgress,
		vocabularyWords,
		removeWord,
		openBook,
		setProgress,
		startSession,
		stopSession,
	}
}
