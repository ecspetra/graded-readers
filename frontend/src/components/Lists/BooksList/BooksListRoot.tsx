import type { ReactNode } from 'react'
import { useBooksQuery } from '../../../hooks/useBooksQuery'
import { useExpandableList } from '../../../hooks/useExpandableList'
import { cn } from '../../../lib/cn'
import type { BOOKS_LIST_LAYOUTS, BOOKS_LIST_TYPES } from '../../../types/book'
import { useBooksListFilters } from '../../Books/hooks/useBooksListFilters'
import type { BooksListFiltersState } from '../../Books/model/types'
import { BooksListContext, type BooksListContextValue } from './context'

interface BooksListRootProps {
	listType: BOOKS_LIST_TYPES
	children: ReactNode
	layout?: BOOKS_LIST_LAYOUTS
	booksToRenderCount?: number
	linkListParam?: string | null
	initialFilters?: Partial<BooksListFiltersState>
	startPage?: number
	getPagePath?: (page: number) => string
	className?: string
}

const BooksListRoot = ({
	listType,
	children,
	layout = 'largeGrid',
	booksToRenderCount,
	linkListParam = null,
	initialFilters,
	startPage = 1,
	getPagePath,
	className,
}: BooksListRootProps) => {
	const { filters, setFilters, isFiltered } = useBooksListFilters(initialFilters)
	const firstPage = isFiltered ? 1 : startPage
	const { books, total, isLoading, isError, hasNextPage, nextPage, loadMore } = useBooksQuery({
		listType,
		startPage: firstPage,
		...filters,
	})
	const {
		visibleItems: booksToRender,
		canExpand,
		expand,
	} = useExpandableList(books, booksToRenderCount)

	const value: BooksListContextValue = {
		listType,
		layout,
		linkListParam,
		books,
		booksToRender,
		total,
		isLoading,
		isInitialLoading: isLoading && books.length === 0,
		isEmpty: !isLoading && books.length === 0,
		isError,
		isFiltered,
		canExpand,
		expand,
		hasNextPage,
		previousPagePath: getPagePath && firstPage > 1 ? getPagePath(firstPage - 1) : null,
		nextPagePath: getPagePath && !isFiltered ? getPagePath(nextPage) : null,
		loadMore,
		filters,
		setFilters,
	}

	return (
		<BooksListContext.Provider value={value}>
			<div className={cn('flex flex-col flex-1 w-full h-full', className)}>{children}</div>
		</BooksListContext.Provider>
	)
}

export default BooksListRoot
