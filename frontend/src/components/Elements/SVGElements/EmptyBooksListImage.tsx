import React from 'react'
import emptyBooksListImageLight from '../../../assets/empty-books-list-image-light.svg'

type EmptyBooksListImageProps = {
	classNames?: string
}

const EmptyBooksListImage: React.FC<EmptyBooksListImageProps> = ({ classNames = '' }) => {

	return (
		<img
			src={emptyBooksListImageLight}
			alt="empty-books-list-image"
			className={`block ${classNames}`}
		/>
	)
}

export default EmptyBooksListImage
