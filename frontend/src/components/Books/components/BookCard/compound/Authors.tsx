import React from 'react'
import { formatAuthors } from '../../../../../handlers/bookHandlers'
import { useBookCardContext } from './BookCardContext'

interface BookCardAuthorsProps {
	classNames?: string
}

const BookCardAuthors: React.FC<BookCardAuthorsProps> = ({ classNames = '' }) => {
	const book = useBookCardContext()

	return (
		<span
			className={`block text-text_secondary_color text-sm truncate font-semibold ${classNames}`}
		>
			{formatAuthors(book.authors)}
		</span>
	)
}

export default BookCardAuthors
