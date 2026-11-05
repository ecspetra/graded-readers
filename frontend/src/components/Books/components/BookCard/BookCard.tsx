import { type BOOKS_LIST_LAYOUTS, type BookListItem } from '../../../../types/book'
import BookCardInCompactGrid from './layouts/BookCardInCompactGrid'
import BookCardInConversionProcess from './layouts/BookCardInConversionProcess'
import BookCardInLargeGrid from './layouts/BookCardInLargeGrid'
import BookCardInUserProgressList from './layouts/BookCardInUserProgressList'

interface BookProps {
	book: BookListItem
	layout: BOOKS_LIST_LAYOUTS
	isBookInConversionProcess: boolean
	isUserProgressListCard: boolean
	isShowLevelBadge: boolean
}

const BookCard: React.FC<BookProps> = ({
	book,
	layout = 'largeGrid',
	isBookInConversionProcess,
	isUserProgressListCard,
	isShowLevelBadge,
}) => {
	const isCompactLayout = layout === 'compactGrid'

	if (isBookInConversionProcess) {
		return <BookCardInConversionProcess book={book} isShowLevelBadge={isShowLevelBadge} />
	}

	if (isUserProgressListCard) {
		return (
			<BookCardInUserProgressList
				book={book}
				layout={layout}
				isShowLevelBadge={isShowLevelBadge}
			/>
		)
	}

	if (isCompactLayout) {
		return <BookCardInCompactGrid book={book} isShowLevelBadge={isShowLevelBadge} />
	}

	return <BookCardInLargeGrid book={book} isShowLevelBadge={isShowLevelBadge} />
}

export default BookCard
