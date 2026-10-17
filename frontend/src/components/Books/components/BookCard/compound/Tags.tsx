import React from 'react'
import TagsList from '../../../../Elements/TagsList/TagsList'
import { useBookCardContext } from './BookCardContext'

interface BookCardTagsProps {
	classNames?: string
}

const BookCardTags: React.FC<BookCardTagsProps> = ({ classNames = '' }) => {
	const book = useBookCardContext()

	return <TagsList tags={book.tags} classNames={`gap-y-1 mt-auto mb-2 ${classNames}`} />
}

export default BookCardTags
