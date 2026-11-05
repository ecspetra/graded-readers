import React from 'react'
import compactEmptyListFavoritesImageLight from '../../../assets/compact-empty-list-favorites-image-light.svg'

type CompactEmptyListFavoritesImageProps = {
	classNames?: string
}

const CompactEmptyListFavoritesImage: React.FC<CompactEmptyListFavoritesImageProps> = ({
	classNames = '',
}) => {

	return (
		<img
			src={compactEmptyListFavoritesImageLight}
			alt="compact-empty-list-favorites-image"
			className={`block ${classNames}`}
		/>
	)
}

export default CompactEmptyListFavoritesImage
