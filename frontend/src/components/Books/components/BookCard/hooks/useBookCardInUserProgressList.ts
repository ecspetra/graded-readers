import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { ROUTE_PATHS } from '../../../../../constants/routes'
import { useReaderStore } from '../../../../../store/useReaderStore'
import { type BookListItem } from '../../../../../types/book'

export const useBookCardInUserProgressList = (book: BookListItem) => {
	const navigate = useNavigate()
	// Прогресс с сервера; локальный может быть свежее, если запрос ещё не дошёл
	const localProgress = useReaderStore((s) => s.progressMap[book.id]?.progress ?? 0)
	const bookProgress = Math.max(localProgress, book.readingProgress)

	const handleContinueReading = useCallback(() => {
		navigate(ROUTE_PATHS.readerPage(book.id))
	}, [navigate, book.id])

	const handleCardClick = useCallback((e: React.MouseEvent) => {
		const target = e.target as HTMLElement

		if (target.closest('button')) {
			e.preventDefault()
		}
	}, [])

	return {
		bookProgress,
		handleCardClick,
		handleContinueReading,
	}
}
