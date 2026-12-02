import type { ReactNode } from 'react'
import { useBooksQuery } from '../../../hooks/useBooksQuery'
import { useExpandableList } from '../../../hooks/useExpandableList'
import { cn } from '../../../lib/cn'
import type { BOOKS_LIST_LAYOUTS, BOOKS_LIST_TYPES } from '../../../types/book'
import { useBooksListFilters } from '../../Books/hooks/useBooksListFilters'
import { BooksListContext, type BooksListContextValue } from './context'

interface BooksListRootProps {
	listType: BOOKS_LIST_TYPES
	children: ReactNode
	layout?: BOOKS_LIST_LAYOUTS
	booksToRenderCount?: number
	linkListParam?: string | null
	className?: string
}

const BooksListRoot = ({
	listType,
	children,
	layout = 'largeGrid',
	booksToRenderCount,
	linkListParam = null,
	className,
}: BooksListRootProps) => {
	const { filters, setFilters, isFiltered } = useBooksListFilters()
	const { books, total, isLoading, isError, hasNextPage, loadMore } = useBooksQuery({
		listType,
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
