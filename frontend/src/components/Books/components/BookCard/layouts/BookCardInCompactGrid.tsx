import React from 'react'
import { type BookListItem } from '../../../../../types/book'
import BookCardParts from '../compound/BookCardParts'

interface BookCardInCompactGridProps {
	book: BookListItem
	isShowLevelBadge?: boolean
	children?: React.ReactNode
}

const BookCardInCompactGrid: React.FC<BookCardInCompactGridProps> = ({
	book,
	isShowLevelBadge = false,
	children,
}) => {
	return (
		<BookCardParts.Root book={book} isUseTransition linkClassNames="block w-full">
			<BookCardParts.Cover>
				<BookCardParts.CoverImage classNames="block card-shadow mb-2 rounded-2xl cursor-pointer duration-300 group-hover:shadow-[0_4px_14px_color-mix(in_oklab,var(--palette-dark-navy)_10%,transparent)]" />
				{isShowLevelBadge && <BookCardParts.LevelBadge isAbsolutePositioned />}
			</BookCardParts.Cover>
			<BookCardParts.Title renderAs="paragraph" />
			{children}
		</BookCardParts.Root>
	)
}

export default BookCardInCompactGrid
