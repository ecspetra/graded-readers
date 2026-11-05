import { isBookInConversionProcess } from '../../../handlers/bookHandlers'
import { BOOKS_LISTS, type BOOKS_LIST_TYPES } from '../../../types/book'
import BookCard from '../../Books/components/BookCard/BookCard'
import { useBooksListContext } from './context'

// Уровень книги важен только в личных списках чтения; в каталоге и My Books карточка обходится без него
const LEVEL_BADGE_LIST_TYPES: BOOKS_LIST_TYPES[] = [
	BOOKS_LISTS.currently_reading.value,
	BOOKS_LISTS.finished.value,
	BOOKS_LISTS.favorites.value,
]

const BooksListGrid: React.FC = () => {
	const { booksToRender, listType, layout } = useBooksListContext()

	const isShowLevelBadge = LEVEL_BADGE_LIST_TYPES.includes(listType)

	const getBookCards = () => {
		return booksToRender.map((book) => {
			const isInConversionProcess =
				isBookInConversionProcess(book) && listType === BOOKS_LISTS.my_books.value
			const isUserProgressListCard = listType === BOOKS_LISTS.currently_reading.value

			return (
				<BookCard
					key={book.id}
					book={book}
					isBookInConversionProcess={isInConversionProcess}
					isUserProgressListCard={isUserProgressListCard}
					isShowLevelBadge={isShowLevelBadge}
					layout={layout}
				/>
			)
		})
	}

	switch (layout) {
		case 'largeGrid':
			return (
				// Карточки без подложки: разделяет их только воздух, поэтому зазоры шире, а между рядами больше, чем между колонками
				<div className="left-1/2 relative items-stretch self-center gap-x-8 gap-y-14 grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] w-full -translate-x-1/2">
					{getBookCards()}
				</div>
			)
		case 'compactGrid':
			return (
				<div className="left-1/2 relative items-stretch self-center gap-4 grid grid-cols-[repeat(auto-fill,minmax(120px,1fr))] w-full -translate-x-1/2">
					{getBookCards()}
				</div>
			)
		case 'verticalList':
			return <div className="p-6 w-full card">{getBookCards()}</div>
	}
}

export default BooksListGrid
