import { useCallback } from 'react'
import type { MouseEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ROUTE_PATHS } from '../../../../../constants/routes'
import { useReaderStore } from '../../../../../store/useReaderStore'
import { type BookListItem } from '../../../../../types/book'

export const useBookCardInUserProgressList = (book: BookListItem) => {
	const navigate = useNavigate()
	const localProgress = useReaderStore((s) => s.progressMap[book.id]?.progress ?? 0)
	const bookProgress = Math.max(localProgress, book.readingProgress)

	const handleContinueReading = useCallback(() => {
		void navigate(ROUTE_PATHS.readerPage(book.id))
	}, [navigate, book.id])

	const handleCardClick = useCallback((e: MouseEvent) => {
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
