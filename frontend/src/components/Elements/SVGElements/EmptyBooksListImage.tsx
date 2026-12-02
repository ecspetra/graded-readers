import { cn } from '../../../lib/cn'
import emptyBooksListImageLight from '../../../assets/empty-books-list-image-light.svg'

interface EmptyBooksListImageProps {
	className?: string
}

const EmptyBooksListImage = ({ className = '' }: EmptyBooksListImageProps) => {
	return (
		<img
			src={emptyBooksListImageLight}
			alt="empty-books-list-image"
			className={cn('block', className)}
		/>
	)
}

export default EmptyBooksListImage
