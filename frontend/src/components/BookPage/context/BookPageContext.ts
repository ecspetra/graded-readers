import { createContext, useContext } from 'react'
import { type BookDetailItem } from '../../../types/book'

export const BookPageContext = createContext<BookDetailItem | null>(null)

export const useBookPageContext = (): BookDetailItem => {
	const book = useContext(BookPageContext)

	if (!book) {
		throw new Error('BookPage sections must be rendered within BookPageContext.Provider')
	}

	return book
}
