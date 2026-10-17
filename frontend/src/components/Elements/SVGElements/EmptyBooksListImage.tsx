import React from 'react'
import emptyBooksListImageDark from '../../../assets/empty-books-list-image-dark.svg'
import emptyBooksListImageLight from '../../../assets/empty-books-list-image-light.svg'
import { useThemeContext } from '../../../context/ThemeContext'

type EmptyBooksListImageProps = {
	classNames?: string
}

const EmptyBooksListImage: React.FC<EmptyBooksListImageProps> = ({ classNames = '' }) => {
	const { isLightTheme } = useThemeContext()

	return (
		<img
			src={isLightTheme ? emptyBooksListImageLight : emptyBooksListImageDark}
			alt="empty-books-list-image"
			className={`block ${classNames}`}
		/>
	)
}

export default EmptyBooksListImage
