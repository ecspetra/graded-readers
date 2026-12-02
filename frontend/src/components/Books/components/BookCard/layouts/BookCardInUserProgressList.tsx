import type { MouseEvent } from 'react'
import { useNavigate } from 'react-router-dom'
import { ROUTE_PATHS } from '../../../../../constants/routes'
import { useReaderStore } from '../../../../../store/useReaderStore'
import type { BOOKS_LIST_LAYOUTS } from '../../../../../types/book'
import Button from '../../../../Elements/Button/Button'
import { toPercent } from '../../../../../utils/number'
import ArrowIcon from '../../../../Elements/SVGElements/ArrowIcon'
import BookCardParts from '../compound/BookCardParts'
import type { BookCardLayoutProps } from '../types'
import BookCardInCompactGrid from './BookCardInCompactGrid'
import BookCardInLargeGrid from './BookCardInLargeGrid'

interface BookCardInUserProgressListProps extends BookCardLayoutProps {
	layout: BOOKS_LIST_LAYOUTS
}

const BookCardInUserProgressList = ({
	book,
	layout,
	isShowLevelBadge = false,
	fromList,
}: BookCardInUserProgressListProps) => {
	const navigate = useNavigate()
	const localProgress = useReaderStore((state) => state.progressMap[book.id]?.progress ?? 0)
	const percent = toPercent(Math.max(localProgress, book.readingProgress))
	const isStarted = percent > 0

	const continueReading = (event: MouseEvent) => {
		event.preventDefault()
		event.stopPropagation()
		void navigate(ROUTE_PATHS.readerPage(book.id))
	}

	if (layout === 'verticalList') {
		return (
			<BookCardParts.Root
				book={book}
				fromList={fromList}
				isHorizontal
				linkClassName="w-full [&:not(:last-child)]:mb-6"
				cardClassName="gap-3 sm:gap-4"
			>
				<BookCardParts.CoverImage className="flex-none group-hover:shadow-[0_4px_14px_color-mix(in_oklab,var(--palette-dark-navy)_10%,transparent)] rounded-xl w-16 sm:w-20 transition-shadow duration-300" />
				<span className="w-full min-w-0">
					<span className="flex justify-between items-start gap-3 sm:gap-4 mb-3 sm:mb-4">
						<span className="w-full min-w-0">
							<span className="flex flex-wrap items-center gap-x-2 gap-y-1 w-full">
								<BookCardParts.Title className="min-w-0" />
								<BookCardParts.LevelBadge hasBackground={false} />
							</span>
							<BookCardParts.Authors />
						</span>
						<Button
							variant="default"
							size="small"
							icon={<ArrowIcon />}
							onClick={continueReading}
							className="flex-none"
							aria-label={`Continue reading ${book.title}`}
						/>
					</span>
					<BookCardParts.Progress percent={percent} variant="readingInCard" />
				</span>
			</BookCardParts.Root>
		)
	}

	if (layout === 'compactGrid') {
		return (
			<BookCardInCompactGrid book={book} fromList={fromList} isShowLevelBadge={isShowLevelBadge}>
				<BookCardParts.Progress percent={percent} variant="bar" className="mt-2" />
			</BookCardInCompactGrid>
		)
	}

	return (
		<BookCardInLargeGrid book={book} fromList={fromList} isShowLevelBadge={isShowLevelBadge}>
			<span className="flex flex-col gap-2.5 mt-auto pt-4">
				<BookCardParts.Progress percent={percent} variant="bar" />
				<span className="flex justify-between items-center gap-3 text-sm">
					<span className="font-semibold text-ink-muted tabular-nums">
						{isStarted ? `${percent}% read` : 'Not started'}
					</span>
					<Button variant="text" onClick={continueReading}>
						{isStarted ? 'Continue reading' : 'Start reading'}
					</Button>
				</span>
			</span>
		</BookCardInLargeGrid>
	)
}

export default BookCardInUserProgressList
