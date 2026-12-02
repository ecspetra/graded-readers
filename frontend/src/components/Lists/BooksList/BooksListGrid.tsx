import { isBookInConversionProcess } from '../../../handlers/bookHandlers'
import { cn } from '../../../lib/cn'
import { BOOKS_LISTS, type BOOKS_LIST_LAYOUTS, type BOOKS_LIST_TYPES } from '../../../types/book'
import BookCard from '../../Books/components/BookCard/BookCard'
import { useBooksListContext } from './context'

const LEVEL_BADGE_LIST_TYPES: BOOKS_LIST_TYPES[] = [
	BOOKS_LISTS.currently_reading.value,
	BOOKS_LISTS.finished.value,
]

const LAYOUT_CLASS_NAMES: Record<BOOKS_LIST_LAYOUTS, string> = {
	largeGrid:
		'grid grid-cols-2 sm:grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-x-4 sm:gap-x-8 gap-y-8 sm:gap-y-14 items-stretch',
	compactGrid: 'grid grid-cols-[repeat(auto-fill,minmax(110px,1fr))] gap-4 items-stretch',
	verticalList: 'p-4 sm:p-6 card',
}

const BooksListGrid = () => {
	const { booksToRender, listType, layout, linkListParam } = useBooksListContext()
	const isShowLevelBadge = LEVEL_BADGE_LIST_TYPES.includes(listType)
	const isMyBooks = listType === BOOKS_LISTS.my_books.value
	const isProgressCard = listType === BOOKS_LISTS.currently_reading.value

	return (
		<div className={cn('w-full', LAYOUT_CLASS_NAMES[layout])}>
			{booksToRender.map((book) => (
				<BookCard
					key={book.id}
					book={book}
					layout={layout}
					fromList={linkListParam}
					isInConversionProcess={isMyBooks && isBookInConversionProcess(book)}
					isProgressCard={isProgressCard}
					isShowLevelBadge={isShowLevelBadge}
				/>
			))}
		</div>
	)
}

export default BooksListGrid
