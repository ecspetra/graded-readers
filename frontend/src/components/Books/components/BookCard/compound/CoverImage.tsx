import React from 'react'
import BookCover from '../../../../Elements/BookCover/BookCover'
import { useBookCardContext } from './BookCardContext'

interface BookCardCoverImageProps {
	classNames?: string
}

const BookCardCoverImage: React.FC<BookCardCoverImageProps> = ({
	classNames = 'block rounded-3xl',
}) => {
	const book = useBookCardContext()

	return <BookCover src={book.cover ?? undefined} classNames={classNames} />
}

export default BookCardCoverImage
