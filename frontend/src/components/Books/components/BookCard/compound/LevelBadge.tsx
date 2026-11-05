import React from 'react'
import BookLevelBadge from '../../../../Elements/BookLevelBadge/BookLevelBadge'
import { useBookCardContext } from './BookCardContext'

interface BookCardLevelBadgeProps {
	classNames?: string
	isBookLevelsUpdated?: boolean
	isShowBackground?: boolean
	isAbsolutePositioned?: boolean
}

const BookCardLevelBadge: React.FC<BookCardLevelBadgeProps> = ({
	classNames = '',
	isBookLevelsUpdated = false,
	isShowBackground = true,
	isAbsolutePositioned,
}) => {
	const book = useBookCardContext()
	const badgePosition = isAbsolutePositioned ? 'top-3 left-3 absolute' : ''

	return (
		<BookLevelBadge
			level={book.gradedVersions || []}
			classNames={`${badgePosition} ${classNames}`}
			isBookLevelsUpdated={isBookLevelsUpdated}
			isShowBackground={isShowBackground}
		/>
	)
}

export default BookCardLevelBadge
