import { createContext, useContext } from 'react'
import {
	type BOOKS_LIST_LAYOUTS,
	type BOOKS_LIST_TYPES,
	type BookListItem,
} from '../../../types/book'
import { type BooksListFiltersState } from '../../Books/model/types'

export interface BooksListContextValue {
	listType: BOOKS_LIST_TYPES
	layout: BOOKS_LIST_LAYOUTS
	books: BookListItem[]
	booksToRender: BookListItem[]
	total: number
	isLoading: boolean
	isInitialLoading: boolean
	isEmpty: boolean
	isFiltered: boolean
	canExpand: boolean
	expand: () => void
	hasNextPage: boolean
	loadMore: () => void
	updateBook: (bookId: number, patch: Partial<BookListItem>) => void
	filters: BooksListFiltersState
	setFilters: (next: BooksListFiltersState) => void
}

export const BooksListContext = createContext<BooksListContextValue | null>(null)

export const useBooksListContext = () => {
	const ctx = useContext(BooksListContext)
	if (!ctx) {
		throw new Error('BooksList compound components must be rendered within <BooksList.Root>')
	}
	return ctx
}
