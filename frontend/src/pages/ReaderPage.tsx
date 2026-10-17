import { useEffect, useRef, useState } from 'react'
import { useParams } from 'react-router-dom'
import BookText from '../components/Elements/BookText/BookText'
import Pagination from '../components/Elements/Pagination/Pagination'
import ReaderSettingsPopover from '../components/Elements/ReaderSettingsPopover/ReaderSettingsPopover'
import VocabularyBlock from '../components/Elements/VocabularyBlock/VocabularyBlock'
import { EXAMPLE_EPUB_TEXT } from '../config/exampleEPUBText'
import { type BookData, useReaderStore } from '../store/useReaderStore'

const PAGE_TRANSITION_MS = 150

const ReaderPage = () => {
	const { bookId } = useParams<{ bookId: string }>()
	const [pageIndex, setPageIndex] = useState(0)
	const [fontSize, setFontSize] = useState(18)
	const [isPageVisible, setIsPageVisible] = useState(true)
	const sentinelRef = useRef<HTMLDivElement | null>(null)

	const { userId, openBook, setProgress, startSession, stopSession, progressMap } = useReaderStore()

	const bookProgress: BookData =
		userId && bookId
			? (progressMap[bookId] ?? { progress: 0, currentPage: 0, newWords: [] })
			: { progress: 0, currentPage: 0, newWords: [] }

	const bookText = EXAMPLE_EPUB_TEXT.find((example) => example.id === bookId)
	const totalPages = bookText?.pages.length ?? 0
	const currentPage = pageIndex + 1

	useEffect(() => {
		if (bookId) openBook(bookId)
		startSession()
		return () => stopSession()
	}, [bookId])

	useEffect(() => {
		if (bookProgress.currentPage !== undefined && totalPages > 0) {
			setPageIndex(Math.min(bookProgress.currentPage, totalPages - 1))
		}
	}, [bookProgress.currentPage, totalPages])

	const handlePageChange = (page: number) => {
		const newIndex = page - 1
		setIsPageVisible(false)
		window.scrollTo({ top: 0, behavior: 'smooth' })
		setTimeout(() => {
			setPageIndex(newIndex)
			setProgress(bookId!, page / totalPages, newIndex)
			setIsPageVisible(true)
		}, PAGE_TRANSITION_MS)
	}

	// Left/right arrow keys turn the page, like a native e-reader.
	useEffect(() => {
		const handleKeyDown = (e: KeyboardEvent) => {
			const target = e.target as HTMLElement
			if (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable) {
				return
			}

			if (e.key === 'ArrowRight' && currentPage < totalPages) {
				handlePageChange(currentPage + 1)
			} else if (e.key === 'ArrowLeft' && currentPage > 1) {
				handlePageChange(currentPage - 1)
			}
		}
		window.addEventListener('keydown', handleKeyDown)
		return () => window.removeEventListener('keydown', handleKeyDown)
	}, [currentPage, totalPages])

	if (!bookText) return null

	const page = bookText.pages[pageIndex]

	return (
		<>
			<div className="flex flex-col flex-1 mx-auto mt-10 max-w-3xl">
				<div
					className={`transition-opacity duration-150 ${
						isPageVisible ? 'opacity-100' : 'opacity-0'
					}`}
				>
					<BookText content={page.content} fontSize={fontSize} />
				</div>
				<Pagination current={currentPage} total={totalPages} onChange={handlePageChange} />
				<div ref={sentinelRef} className="h-px" />
			</div>
			<div className="right-8 bottom-8 z-10 fixed flex flex-col items-end gap-3 transition-[bottom] duration-300">
				<ReaderSettingsPopover fontSize={fontSize} onFontSizeChange={setFontSize} />
				<VocabularyBlock newWords={bookProgress.newWords} />
			</div>
		</>
	)
}

export default ReaderPage
