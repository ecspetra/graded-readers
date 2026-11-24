import BookCover from '../../../../Elements/BookCover/BookCover'
import { useBookCardContext } from './BookCardContext'

interface BookCardCoverImageProps {
	classNames?: string
}

const BookCardCoverImage = ({ classNames = 'block rounded-3xl' }: BookCardCoverImageProps) => {
	const book = useBookCardContext()

	return <BookCover src={book.cover ?? undefined} classNames={classNames} />
}

export default BookCardCoverImage
