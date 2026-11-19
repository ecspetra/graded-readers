import compactEmptyListFavoritesImageLight from '../../../assets/compact-empty-list-favorites-image-light.svg'

interface CompactEmptyListFavoritesImageProps {
	classNames?: string
}

const CompactEmptyListFavoritesImage = ({
	classNames = '',
}: CompactEmptyListFavoritesImageProps) => {
	return (
		<img
			src={compactEmptyListFavoritesImageLight}
			alt="compact-empty-list-favorites-image"
			className={`block ${classNames}`}
		/>
	)
}

export default CompactEmptyListFavoritesImage
