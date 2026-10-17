import React from 'react'
import { type BOOKS_LIST_LAYOUTS, type BookListItem } from '../../../../../types/book'
import Button from '../../../../Elements/Button/Button'
import ArrowIcon from '../../../../Elements/SVGElements/ArrowIcon'
import BookCardParts from '../compound/BookCardParts'
import { useBookCardInUserProgressList } from '../hooks/useBookCardInUserProgressList'

interface BookCardInUserProgressListProps {
	book: BookListItem
	layout: BOOKS_LIST_LAYOUTS
}

interface BookCardInUserProgressListLayoutProps {
	book: BookListItem
	bookProgress: number
	handleCardClick: (e: React.MouseEvent) => void
	handleContinueReading: () => void
}

const GridBookCard: React.FC<BookCardInUserProgressListLayoutProps> = ({
	book,
	bookProgress,
	handleCardClick,
	handleContinueReading,
}) => (
	<BookCardParts.Root
		book={book}
		onClick={handleCardClick}
		cardClassNames="group-hover:shadow-[0_4px_14px_rgba(var(--color-dark-navy),0.1)] p-2 h-full duration-300 cursor-pointer card"
	>
		<BookCardParts.Cover>
			<BookCardParts.CoverImage />
			<BookCardParts.LevelBadge isAbsolutePositioned />
		</BookCardParts.Cover>
		<BookCardParts.Body pinFooterToBottom>
			<span className="mb-3">
				<BookCardParts.Tags />
				<BookCardParts.Title />
				<BookCardParts.Authors classNames="mb-8" />
			</span>
			<span className="flex flex-col gap-3 mt-auto">
				<BookCardParts.Progress
					progress={bookProgress}
					variant="readingProgressInBookCard"
					isStaticStyle
				/>
				<Button
					buttonType="default"
					buttonSize="small"
					classNames="w-full"
					onClick={handleContinueReading}
				>
					Continue Reading
				</Button>
			</span>
		</BookCardParts.Body>
	</BookCardParts.Root>
)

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
		<BookCardParts.CoverImage classNames="block rounded-xl w-[80px] group-hover:shadow-[0_4px_14px_rgba(var(--color-dark-navy),0.1)] duration-300" />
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
}) => {
	const { bookProgress, handleCardClick, handleContinueReading } =
		useBookCardInUserProgressList(book)
	const layoutProps = { book, bookProgress, handleCardClick, handleContinueReading }

	return layout === 'verticalList' ? (
		<VerticalListBookCard {...layoutProps} />
	) : (
		<GridBookCard {...layoutProps} />
	)
}

export default BookCardInUserProgressList
