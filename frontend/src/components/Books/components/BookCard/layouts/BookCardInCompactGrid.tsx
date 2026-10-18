import React from 'react'
import { type BookListItem } from '../../../../../types/book'
import BookCardParts from '../compound/BookCardParts'

interface BookCardInCompactGridProps {
	book: BookListItem
}

const BookCardInCompactGrid: React.FC<BookCardInCompactGridProps> = ({ book }) => {
	return (
		<BookCardParts.Root
			book={book}
			isUseTransition
			linkClassNames="block w-full"
		>
			<BookCardParts.Cover>
				<BookCardParts.CoverImage classNames="block card-shadow mb-2 rounded-2xl cursor-pointer duration-300 group-hover:shadow-[0_4px_14px_rgba(var(--color-dark-navy),0.1)]" />
				<BookCardParts.LevelBadge isAbsolutePositioned />
			</BookCardParts.Cover>
			<BookCardParts.Title renderAs="paragraph" />
		</BookCardParts.Root>
	)
}

export default BookCardInCompactGrid
