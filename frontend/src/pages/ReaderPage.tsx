import { useEffect, useEffectEvent, useMemo, useRef, useState } from 'react'
import { useParams, useSearchParams } from 'react-router-dom'
import { useShallow } from 'zustand/react/shallow'
import { updateReadingStateApi } from '../api/books'
import BookText from '../components/Elements/BookText/BookText'
import Pagination from '../components/Elements/Pagination/Pagination'
import ReaderSettingsPopover from '../components/Elements/ReaderSettingsPopover/ReaderSettingsPopover'
import { DEFAULT_FONT_SIZE, type FontSize } from '../config/reader'
import PageLoader from '../components/Elements/SVGElements/PageLoader'
import VocabularyBlock from '../components/Elements/VocabularyBlock/VocabularyBlock'
import ErrorState from '../components/PageLayout/ErrorState'
import { getSourceKey, resolveReaderSource } from '../handlers/readerSource'
import { useBookText } from '../hooks/useBookText'
import { useKeyDown } from '../hooks/useKeyDown'
import { useInvalidateBook } from '../hooks/useReadingState'
import { useSwipe } from '../hooks/useSwipe'
import { cn } from '../lib/cn'
import { getBookData, getSourcePosition, useReaderStore } from '../store/useReaderStore'
import type { BookContentMeta } from '../types/book'

const PAGE_TRANSITION_MS = 150

const getReadingProgress = (meta: BookContentMeta, page: number) => {
	if (page >= meta.totalPages || !meta.totalWords) return 1
	return Math.min(1, (page * meta.wordsPerPage) / meta.totalWords)
}

const ReaderPage = () => {
	const { bookId = '' } = useParams<{ bookId: string }>()
	const [searchParams] = useSearchParams()
	const versionParam = searchParams.get('version')

	const { setPosition, setPageInfo } = useReaderStore(
		useShallow((state) => ({ setPosition: state.setPosition, setPageInfo: state.setPageInfo })),
	)
	const invalidateBook = useInvalidateBook()
	const hasSyncedProgressRef = useRef(false)
	const pageTransitionRef = useRef<ReturnType<typeof setTimeout>>(undefined)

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

	const [requestedPage, setRequestedPage] = useState(
		() =>
			getSourcePosition(getBookData(useReaderStore.getState().progressMap, bookId), sourceKey).page,
	)
	const [fontSize, setFontSize] = useState<FontSize>(DEFAULT_FONT_SIZE)
	const [isPageVisible, setIsPageVisible] = useState(true)

	const { meta, page, pageNumber, totalPages, isMetaLoading, isMissing, isError, retry } =
		useBookText(source, requestedPage)

	const isPageShown = Boolean(page)

	useEffect(() => {
		if (isPageShown) setPageInfo({ bookId, currentPage: pageNumber, totalPages })
	}, [bookId, isPageShown, pageNumber, totalPages, setPageInfo])

	useEffect(() => () => setPageInfo(null), [setPageInfo])

	const handleLeave = useEffectEvent(() => {
		clearTimeout(pageTransitionRef.current)
		if (hasSyncedProgressRef.current) invalidateBook(bookId, { includeAccount: true })
	})

	useEffect(() => () => handleLeave(), [bookId])

	const savePosition = (targetPage: number) => {
		if (!meta?.totalPages) return
		const progress = getReadingProgress(meta, targetPage)
		const isLastPage = targetPage >= meta.totalPages
		setPosition(bookId, { page: targetPage, source: sourceKey, progress })
		updateReadingStateApi(bookId, {
			progress,
			source: sourceKey,
			...(isLastPage && { isFinished: true }),
		})
			.then(() => {
				hasSyncedProgressRef.current = true
			})
			.catch(() => undefined)
	}

	const saveShownPosition = useEffectEvent(() => savePosition(pageNumber))

	useEffect(() => {
		if (isPageShown) saveShownPosition()
	}, [isPageShown, sourceKey])

	const goToPage = (target: number) => {
		if (!totalPages || target < 1 || target > totalPages || target === pageNumber) return

		setIsPageVisible(false)
		window.scrollTo({ top: 0, behavior: 'smooth' })
		clearTimeout(pageTransitionRef.current)
		pageTransitionRef.current = setTimeout(() => {
			setRequestedPage(target)
			savePosition(target)
			setIsPageVisible(true)
		}, PAGE_TRANSITION_MS)
	}

	useKeyDown(
		(event) => {
			if (event.altKey || event.ctrlKey || event.metaKey) return
			if (event.key === 'ArrowRight') goToPage(pageNumber + 1)
			else if (event.key === 'ArrowLeft') goToPage(pageNumber - 1)
		},
		{ enabled: isPageShown },
	)

	const swipeHandlers = useSwipe({
		onSwipeLeft: () => goToPage(pageNumber + 1),
		onSwipeRight: () => goToPage(pageNumber - 1),
	})

	if (isMissing) {
		return <ErrorState title="Text is not available" text="This book has no readable text yet." />
	}
	if (isError) {
		return (
			<ErrorState
				title="Couldn’t load the book"
				text="Check your connection and try again."
				onRetry={retry}
			/>
		)
	}
	if (meta?.status === 'failed') {
		return (
			<ErrorState
				title="This book couldn’t be prepared for reading"
				text={meta.error || 'The EPUB file could not be read.'}
			/>
		)
	}
	if (meta && meta.status !== 'done') {
		return (
			<ErrorState
				title="Preparing the text…"
				text="The book is being prepared for reading. This page will update automatically."
			/>
		)
	}
	if (isMetaLoading || !page) return <PageLoader isCentered />

	return (
		<>
			<article
				className="flex flex-col flex-1 mx-auto mt-2 lg:mt-10 pb-20 sm:pb-24 lg:pb-0 w-full max-w-3xl"
				{...swipeHandlers}
			>
				<div
					className={cn(
						'transition-opacity duration-150 motion-reduce:transition-none',
						isPageVisible ? 'opacity-100' : 'opacity-0',
					)}
				>
					<BookText bookId={bookId} content={page.html} fontSize={fontSize} />
				</div>
				<Pagination current={pageNumber} total={totalPages} onChange={goToPage} />
			</article>
			<div className="right-3 sm:right-4 lg:right-8 bottom-[max(0.75rem,env(safe-area-inset-bottom))] sm:bottom-4 lg:bottom-8 z-20 fixed flex flex-row-reverse sm:flex-col items-end gap-2 sm:gap-3">
				<ReaderSettingsPopover fontSize={fontSize} onFontSizeChange={setFontSize} />
				<VocabularyBlock bookId={bookId} />
			</div>
		</>
	)
}

export default ReaderPage
