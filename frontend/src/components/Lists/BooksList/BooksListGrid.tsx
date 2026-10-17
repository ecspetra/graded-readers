import { isBookInConversionProcess } from '../../../handlers/bookHandlers'
import { BOOKS_LISTS } from '../../../types/book'
import BookCard from '../../Books/components/BookCard/BookCard'
import { useBooksListContext } from './context'

const BooksListGrid: React.FC = () => {
	const { booksToRender, listType, layout } = useBooksListContext()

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
					layout={layout}
				/>
			)
		})
	}

	switch (layout) {
		case 'largeGrid':
			return (
				<div className="left-1/2 relative items-stretch self-center gap-4 grid grid-cols-[repeat(auto-fill,minmax(260px,1fr))] w-full -translate-x-1/2">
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
