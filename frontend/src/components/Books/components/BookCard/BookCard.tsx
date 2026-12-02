import type { BOOKS_LIST_LAYOUTS } from '../../../../types/book'
import BookCardInCompactGrid from './layouts/BookCardInCompactGrid'
import BookCardInConversionProcess from './layouts/BookCardInConversionProcess'
import BookCardInLargeGrid from './layouts/BookCardInLargeGrid'
import BookCardInUserProgressList from './layouts/BookCardInUserProgressList'
import type { BookCardLayoutProps } from './types'

interface BookCardProps extends BookCardLayoutProps {
	layout: BOOKS_LIST_LAYOUTS
	isInConversionProcess?: boolean
	isProgressCard?: boolean
}

const BookCard = ({ layout, isInConversionProcess, isProgressCard, ...props }: BookCardProps) => {
	if (isInConversionProcess) return <BookCardInConversionProcess {...props} />
	if (isProgressCard) return <BookCardInUserProgressList layout={layout} {...props} />
	if (layout === 'compactGrid') return <BookCardInCompactGrid {...props} />
	return <BookCardInLargeGrid {...props} />
}

export default BookCard
