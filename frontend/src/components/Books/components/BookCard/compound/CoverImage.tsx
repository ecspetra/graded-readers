import { cn } from '../../../../../lib/cn'
import BookCover from '../../../../Elements/BookCover/BookCover'
import { useBookCardContext } from './BookCardContext'

interface BookCardCoverImageProps {
	className?: string
}

const BookCardCoverImage = ({ className }: BookCardCoverImageProps) => {
	const { cover, title } = useBookCardContext()
	return (
		<BookCover
			src={cover}
			alt={`Cover of ${title}`}
			className={cn('block rounded-3xl', className)}
		/>
	)
}

export default BookCardCoverImage
