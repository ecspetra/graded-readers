import type { BOOKS_LIST_LAYOUTS, BOOKS_LIST_TYPES } from '../../../types/book'
import BooksList from '../BooksList/BooksList'

interface LargeGridBooksListProps {
	listType: BOOKS_LIST_TYPES
	isShowFilters?: boolean
	layout?: BOOKS_LIST_LAYOUTS
}

const LargeGridBooksList = ({
	listType,
	isShowFilters = false,
	layout = 'largeGrid',
}: LargeGridBooksListProps) => (
	<BooksList.Root listType={listType} layout={layout} linkListParam={listType}>
		{isShowFilters && <BooksList.Filters />}
		<BooksList.State>
			<BooksList.Grid />
			<BooksList.LoadMore />
		</BooksList.State>
	</BooksList.Root>
)

export default LargeGridBooksList
