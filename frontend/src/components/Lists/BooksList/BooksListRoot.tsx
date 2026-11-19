import { useBooksQuery } from '../../../hooks/useBooksQuery'
import { useExpandableList } from '../../../hooks/useExpandableList'
import { type BOOKS_LIST_LAYOUTS, type BOOKS_LIST_TYPES } from '../../../types/book'
import { useBooksListFilters } from '../../Books/hooks/useBooksListFilters'
import { BooksListContext } from './context'

interface BooksListRootProps {
	listType: BOOKS_LIST_TYPES
	children: React.ReactNode
	layout?: BOOKS_LIST_LAYOUTS
	booksToRenderCount?: number
	classNames?: string
}

const BooksListRoot: React.FC<BooksListRootProps> = ({
	listType,
	children,
	layout = 'largeGrid',
	booksToRenderCount,
	classNames = '',
}) => {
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

	const isInitialLoading = isLoading && books.length === 0
	const isEmpty = !isLoading && books.length === 0


	return (
		<BooksListContext.Provider
			value={{
				listType,
				layout,
				books,
				booksToRender,
				total,
				isLoading,
				isInitialLoading,
				isEmpty,
				isError,
				isFiltered,
				canExpand,
				expand,
				hasNextPage: Boolean(hasNextPage),
				loadMore,
				filters,
				setFilters,
			}}
		>
			<div className={`flex flex-col flex-1 w-full h-full ${classNames}`}>{children}</div>
		</BooksListContext.Provider>
	)
}

export default BooksListRoot
