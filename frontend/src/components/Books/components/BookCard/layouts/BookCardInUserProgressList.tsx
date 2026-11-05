import React from 'react'
import { type BOOKS_LIST_LAYOUTS, type BookListItem } from '../../../../../types/book'
import Button from '../../../../Elements/Button/Button'
import ArrowIcon from '../../../../Elements/SVGElements/ArrowIcon'
import BookCardParts from '../compound/BookCardParts'
import BookCardInCompactGrid from './BookCardInCompactGrid'
import BookCardInLargeGrid from './BookCardInLargeGrid'
import { useBookCardInUserProgressList } from '../hooks/useBookCardInUserProgressList'

interface BookCardInUserProgressListProps {
	book: BookListItem
	layout: BOOKS_LIST_LAYOUTS
	isShowLevelBadge?: boolean
}

interface BookCardInUserProgressListLayoutProps {
	book: BookListItem
	bookProgress: number
	handleCardClick: (e: React.MouseEvent) => void
	handleContinueReading: () => void
}

// Прогресс под автором: полоса, процент и переход в ридер. Остальная карточка та же, что в других списках
const GridBookCardProgress: React.FC<{
	bookProgress: number
	handleContinueReading: () => void
}> = ({ bookProgress = 0, handleContinueReading }) => {
	const progressPercent = Math.round(bookProgress * 100)
	const isStarted = progressPercent > 0

	const handleClick = (e: React.MouseEvent) => {
		// Кнопка внутри ссылки на страницу книги: ведём в ридер, а не на страницу книги
		e.preventDefault()
		e.stopPropagation()
		handleContinueReading()
	}

	return (
		<span className="flex flex-col gap-2.5 mt-auto pt-4">
			<BookCardParts.Progress
				progress={bookProgress}
				variant="readingProgressInHeader"
				isStaticStyle
			/>
			<span className="flex justify-between items-center gap-3 text-sm">
				<span className="font-semibold text-ink-muted tabular-nums">
					{isStarted ? `${progressPercent}% read` : 'Not started'}
				</span>
				<Button buttonType="text" onClick={handleClick}>
					{isStarted ? 'Continue reading' : 'Start reading'}
				</Button>
			</span>
		</span>
	)
}

const VerticalListBookCard: React.FC<BookCardInUserProgressListLayoutProps> = ({
	book,
	bookProgress,
	handleCardClick,
	handleContinueReading,
}) => (
	<BookCardParts.Root
		book={book}
		onClick={handleCardClick}
		linkClassNames="block [&:not(:last-child)]:mb-6 w-full"
		isHorizontalCardLayout
	>
		<BookCardParts.CoverImage classNames="block rounded-xl w-[80px] group-hover:shadow-[0_4px_14px_color-mix(in_oklab,var(--palette-dark-navy)_10%,transparent)] duration-300" />
		<span className="w-full">
			<span className="flex justify-between items-start gap-4">
				<span className="mb-4 w-full">
					<span className="inline-flex justify-start items-center gap-2 w-full">
						<BookCardParts.Title />
						<BookCardParts.LevelBadge isShowBackground={false} />
					</span>
					<BookCardParts.Authors />
				</span>
				<Button
					buttonType="default"
					buttonSize="small"
					buttonIcon={<ArrowIcon classNames="size-5" />}
					onClick={handleContinueReading}
					classNames="flex-none"
				/>
			</span>
			<BookCardParts.Progress
				progress={bookProgress}
				variant="readingProgressInBookCard"
				isStaticStyle
			/>
		</span>
	</BookCardParts.Root>
)

const BookCardInUserProgressList: React.FC<BookCardInUserProgressListProps> = ({
	book,
	layout = 'largeGrid',
	isShowLevelBadge = false,
}) => {
	const { bookProgress, handleCardClick, handleContinueReading } =
		useBookCardInUserProgressList(book)

	switch (layout) {
		case 'verticalList':
			return (
				<VerticalListBookCard
					book={book}
					bookProgress={bookProgress}
					handleCardClick={handleCardClick}
					handleContinueReading={handleContinueReading}
				/>
			)
		case 'compactGrid':
			return (
				<BookCardInCompactGrid book={book} isShowLevelBadge={isShowLevelBadge}>
					<BookCardParts.Progress
						progress={bookProgress ?? 0}
						variant="readingProgressInHeader"
						classNames="block mt-2"
						isStaticStyle
					/>
				</BookCardInCompactGrid>
			)
		default:
			return (
				<BookCardInLargeGrid book={book} isShowLevelBadge={isShowLevelBadge}>
					<GridBookCardProgress
						bookProgress={bookProgress}
						handleContinueReading={handleContinueReading}
					/>
				</BookCardInLargeGrid>
			)
	}
}

export default BookCardInUserProgressList
