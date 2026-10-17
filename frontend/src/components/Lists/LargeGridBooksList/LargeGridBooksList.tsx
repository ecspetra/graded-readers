import { type BOOKS_LIST_LAYOUTS, type BOOKS_LIST_TYPES, BOOKS_LISTS } from '../../../types/book'
import BooksList from '../BooksList/BooksList'

interface LargeGridBooksListProps {
	listType: BOOKS_LIST_TYPES
	isShowFilters?: boolean
	layout?: BOOKS_LIST_LAYOUTS
}

const LargeGridBooksList: React.FC<LargeGridBooksListProps> = ({
	listType = BOOKS_LISTS.public_library.value,
	isShowFilters = false,
	layout = 'largeGrid',
}) => (
	<BooksList.Root listType={listType} layout={layout}>
		{isShowFilters && <BooksList.Filters />}
		<BooksList.State>
			<BooksList.Grid />
			<BooksList.LoadMore />
		</BooksList.State>
	</BooksList.Root>
)

export default LargeGridBooksList
