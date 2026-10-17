import { createContext, useContext } from 'react'
import { type BookListItem } from '../../../../../types/book'

export const BookCardContext = createContext<BookListItem | null>(null)

export const useBookCardContext = (): BookListItem => {
	const book = useContext(BookCardContext)

	if (!book) {
		throw new Error('BookCard compound components must be rendered within BookCardParts.Root')
	}

	return book
}
