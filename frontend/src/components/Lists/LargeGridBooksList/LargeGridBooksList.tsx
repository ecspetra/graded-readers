import type { BOOKS_LIST_LAYOUTS, BOOKS_LIST_TYPES } from '../../../types/book'
import BooksList from '../BooksList/BooksList'

interface LargeGridBooksListProps {
	listType: BOOKS_LIST_TYPES
	isShowFilters?: boolean
	layout?: BOOKS_LIST_LAYOUTS
	startPage?: number
	getPagePath?: (page: number) => string
}

const LargeGridBooksList = ({
	listType,
	isShowFilters = false,
	layout = 'largeGrid',
	startPage,
	getPagePath,
}: LargeGridBooksListProps) => (
	<BooksList.Root
		listType={listType}
		layout={layout}
		linkListParam={listType}
		startPage={startPage}
		getPagePath={getPagePath}
	>
		{isShowFilters && <BooksList.Filters />}
		<BooksList.State>
			<BooksList.PreviousPage />
			<BooksList.Grid />
			<BooksList.LoadMore />
		</BooksList.State>
	</BooksList.Root>
)

export default LargeGridBooksList
