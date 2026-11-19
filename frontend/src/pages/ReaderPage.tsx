import { useQueryClient } from '@tanstack/react-query'
import { useEffect, useMemo, useRef, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { updateReadingStateApi } from '../api/books'
import BookText from '../components/Elements/BookText/BookText'
import Button from '../components/Elements/Button/Button'
import Pagination from '../components/Elements/Pagination/Pagination'
import ReaderSettingsPopover from '../components/Elements/ReaderSettingsPopover/ReaderSettingsPopover'
import Loader from '../components/Elements/SVGElements/Loader'
import VocabularyBlock from '../components/Elements/VocabularyBlock/VocabularyBlock'
import Title from '../components/Title/Title'
import { getSourceKey, resolveReaderSource } from '../handlers/readerSource'
import { useBookText } from '../hooks/useBookText'
import { getBookData, getSourcePosition, useReaderStore } from '../store/useReaderStore'

const PAGE_TRANSITION_MS = 150

const CENTERED_LOADER_CLASSES =
	'absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full'

const ReaderMessage: React.FC<{ title: string; text?: string; onRetry?: () => void }> = ({
	title,
	text,
	onRetry,
}) => (
	<div className="flex flex-col flex-1 justify-center items-center mx-auto mt-10 max-w-xl text-center">
		<Title titleType="h4">{title}</Title>
		{text && <p className="mb-6 font-medium text-ink-muted">{text}</p>}
		{onRetry && (
			<Button buttonType="default" onClick={onRetry}>
				Try again
			</Button>
		)}
	</div>
)

const ReaderPage = () => {
	const { bookId = '' } = useParams<{ bookId: string }>()
	const [searchParams] = useSearchParams()
	const versionParam = searchParams.get('version')

	const { openBook, setPosition, setPageInfo, startSession, stopSession } =
		useReaderStore()
	const queryClient = useQueryClient()
	const hasSyncedProgressRef = useRef(false)

	// Источник и стартовая позиция фиксируются при открытии книги: дальше их
	// меняет только сама читалка, а не обновления стора
	const source = useMemo(
		() =>
			resolveReaderSource(
				bookId,
				versionParam,
				getBookData(useReaderStore.getState().progressMap, bookId).source,
			),
		[bookId, versionParam],
	)
	const sourceKey = getSourceKey(source)

	const [pageNumber, setPageNumber] = useState(() => {
		// У оригинала и каждой версии своя позиция
		const saved = getBookData(useReaderStore.getState().progressMap, bookId)
		return getSourcePosition(saved, sourceKey).page
	})
	const [fontSize, setFontSize] = useState(18)
	const [isPageVisible, setIsPageVisible] = useState(true)

	const {
		meta,
		page,
		pageNumber: currentPage,
		totalPages,
		isMetaLoading,
		isMissing,
		isError,
		retry,
	} = useBookText(source, pageNumber)

	useEffect(() => {
		if (!bookId) return
		openBook(bookId)
		startSession()
		return () => stopSession()
	}, [bookId, openBook, startSession, stopSession])

	// Номер страницы для шапки читалки
	const isPageShown = Boolean(page)
	useEffect(() => {
		if (isPageShown) setPageInfo({ bookId, currentPage, totalPages })
	}, [bookId, isPageShown, currentPage, totalPages, setPageInfo])
	useEffect(() => () => setPageInfo(null), [setPageInfo])

	const savePosition = (targetPage: number) => {
		if (!meta || !meta.totalPages) return
		// Доля прочитанного — слова до конца страницы от всех слов книги
		const wordsRead = targetPage * meta.wordsPerPage
		const progress =
			targetPage >= meta.totalPages || !meta.totalWords
				? 1
				: Math.min(1, wordsRead / meta.totalWords)
		setPosition(bookId, { page: targetPage, source: sourceKey, progress })
		// Прогресс на сервере: из него строятся Currently Reading и Finished.
		// Ошибка сети не мешает читать — следующая страница отправит прогресс снова
		const isLastPage = targetPage >= meta.totalPages
		const update = { progress, source: sourceKey }
		updateReadingStateApi(bookId, isLastPage ? { ...update, isFinished: true } : update)
			.then(() => {
				hasSyncedProgressRef.current = true
			})
			.catch(() => {})
	}

	// Списки книг и прогресс в карточках обновляются, когда пользователь уходит из читалки
	useEffect(
		() => () => {
			if (!hasSyncedProgressRef.current) return
			queryClient.invalidateQueries({ queryKey: ['books'] })
			queryClient.invalidateQueries({ queryKey: ['book', bookId] })
			queryClient.invalidateQueries({ queryKey: ['auth', 'account'] })
		},
		[queryClient, bookId],
	)

	// При первом показе текста запоминаем, что книгу начали читать в этой версии
	useEffect(() => {
		if (isPageShown) savePosition(currentPage)
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [isPageShown, sourceKey])

	const handlePageChange = (target: number) => {
		if (!totalPages || target < 1 || target > totalPages || target === currentPage) return

		setIsPageVisible(false)
		window.scrollTo({ top: 0, behavior: 'smooth' })
		setTimeout(() => {
			setPageNumber(target)
			savePosition(target)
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
	})

	if (isMissing) {
		return (
			<ReaderMessage
				title="Text is not available"
				text="This book has no readable text yet."
			/>
		)
	}
	if (isError) {
		return (
			<ReaderMessage
				title="Couldn’t load the book"
				text="Check your connection and try again."
				onRetry={retry}
			/>
		)
	}
	if (meta?.status === 'failed') {
		return (
			<ReaderMessage
				title="This book couldn’t be prepared for reading"
				text={meta.error || 'The EPUB file could not be read.'}
			/>
		)
	}
	if (meta && meta.status !== 'done') {
		return (
			<ReaderMessage
				title="Preparing the text…"
				text="The book is being prepared for reading. This page will update automatically."
			/>
		)
	}
	if (isMetaLoading || !page) return <Loader classNames={CENTERED_LOADER_CLASSES} />

	return (
		<>
			<div className="flex flex-col flex-1 mx-auto mt-4 lg:mt-10 w-full max-w-3xl">
				<div
					className={`transition-opacity duration-150 ${
						isPageVisible ? 'opacity-100' : 'opacity-0'
					}`}
				>
					<BookText content={page.html} fontSize={fontSize} />
				</div>
				<Pagination current={currentPage} total={totalPages} onChange={handlePageChange} />
			</div>
			<div className="right-4 lg:right-8 bottom-4 lg:bottom-8 z-10 fixed flex flex-col items-end gap-3 transition-[bottom] duration-300">
				<ReaderSettingsPopover fontSize={fontSize} onFontSizeChange={setFontSize} />
				<VocabularyBlock />
			</div>
		</>
	)
}

export default ReaderPage
