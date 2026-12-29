import BooksListFilters from './BooksListFilters'
import BooksListGrid from './BooksListGrid'
import BooksListLoadMore from './BooksListLoadMore'
import BooksListPreviousPage from './BooksListPreviousPage'
import BooksListRoot from './BooksListRoot'
import BooksListState from './BooksListState'

const BooksList = {
	Root: BooksListRoot,
	Filters: BooksListFilters,
	State: BooksListState,
	PreviousPage: BooksListPreviousPage,
	Grid: BooksListGrid,
	LoadMore: BooksListLoadMore,
}

export default BooksList
