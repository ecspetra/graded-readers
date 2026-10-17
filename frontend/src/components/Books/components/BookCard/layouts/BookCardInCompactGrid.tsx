import React from 'react'
import { type BookListItem } from '../../../../../types/book'
import { useBooksListContext } from '../../../../Lists/BooksList/context'
import BookCardParts from '../compound/BookCardParts'

interface BookCardInCompactGridProps {
	book: BookListItem
}

const BookCardInCompactGrid: React.FC<BookCardInCompactGridProps> = ({ book }) => {
	const { updateBook } = useBooksListContext()

	const handleCardClick = () => {
		if (book.isBookLevelsUpdated) {
			updateBook(book.id, { isBookLevelsUpdated: false })
		}
	}

	return (
		<BookCardParts.Root
			book={book}
			onClick={handleCardClick}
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
