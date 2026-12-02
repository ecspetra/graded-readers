import { cn } from '../../../lib/cn'
import compactEmptyListFavoritesImageLight from '../../../assets/compact-empty-list-favorites-image-light.svg'

interface CompactEmptyListFavoritesImageProps {
	className?: string
}

const CompactEmptyListFavoritesImage = ({
	className = '',
}: CompactEmptyListFavoritesImageProps) => {
	return (
		<img
			src={compactEmptyListFavoritesImageLight}
			alt="compact-empty-list-favorites-image"
			className={cn('block', className)}
		/>
	)
}

export default CompactEmptyListFavoritesImage
