import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { ROUTE_PATHS } from '../../../../../constants/routes'
import { useReaderStore } from '../../../../../store/useReaderStore'
import { type BookListItem } from '../../../../../types/book'

export const useBookCardInUserProgressList = (book: BookListItem) => {
	const navigate = useNavigate()
	const bookProgress = useReaderStore((s) => s.progressMap[book.id]?.progress)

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
