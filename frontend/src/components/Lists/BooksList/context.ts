import { createContext, useContext } from 'react'
import type { BOOKS_LIST_LAYOUTS, BOOKS_LIST_TYPES, BookListItem } from '../../../types/book'
import type { BooksListFiltersState } from '../../Books/model/types'

export interface BooksListContextValue {
	listType: BOOKS_LIST_TYPES
	layout: BOOKS_LIST_LAYOUTS
	linkListParam: string | null
	books: BookListItem[]
	booksToRender: BookListItem[]
	total: number
	isLoading: boolean
	isInitialLoading: boolean
	isEmpty: boolean
	isError: boolean
	isFiltered: boolean
	canExpand: boolean
	expand: () => void
	hasNextPage: boolean
	previousPagePath: string | null
	nextPagePath: string | null
	loadMore: () => void
	filters: BooksListFiltersState
	setFilters: (next: BooksListFiltersState) => void
}

export const BooksListContext = createContext<BooksListContextValue | null>(null)

export const useBooksListContext = () => {
	const context = useContext(BooksListContext)
	if (!context)
		throw new Error('BooksList compound components must be rendered within <BooksList.Root>')
	return context
}
