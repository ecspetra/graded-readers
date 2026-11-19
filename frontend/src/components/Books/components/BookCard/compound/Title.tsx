import React from 'react'
import Title from '../../../../Title/Title'
import { useBookCardContext } from './BookCardContext'

interface BookCardTitleProps {
	renderAs?: 'heading' | 'paragraph'
	classNames?: string
}

const BookCardTitle: React.FC<BookCardTitleProps> = ({ renderAs = 'heading', classNames = '' }) => {
	const book = useBookCardContext()

	if (renderAs === 'paragraph') {
		return (
			<p
				className={`line-clamp-2 font-bold text-sm overflow-hidden text-ellipsis break-words leading-normal ${classNames}`}
			>
				{book.title}
			</p>
		)
	}

	return (
		<Title
			titleType="h5"
			classNames={`line-clamp-2 overflow-hidden text-ellipsis break-words ${classNames}`}
		>
			{book.title}
		</Title>
	)
}

export default BookCardTitle
