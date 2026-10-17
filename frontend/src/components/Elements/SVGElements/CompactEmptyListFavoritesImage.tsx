import React from 'react'
import compactEmptyListFavoritesImageDark from '../../../assets/compact-empty-list-favorites-image-dark.svg'
import compactEmptyListFavoritesImageLight from '../../../assets/compact-empty-list-favorites-image-light.svg'
import { useThemeContext } from '../../../context/ThemeContext'

type CompactEmptyListFavoritesImageProps = {
	classNames?: string
}

const CompactEmptyListFavoritesImage: React.FC<CompactEmptyListFavoritesImageProps> = ({
	classNames = '',
}) => {
	const { isLightTheme } = useThemeContext()

	return (
		<img
			src={isLightTheme ? compactEmptyListFavoritesImageLight : compactEmptyListFavoritesImageDark}
			alt="compact-empty-list-favorites-image"
			className={`block ${classNames}`}
		/>
	)
}

export default CompactEmptyListFavoritesImage
