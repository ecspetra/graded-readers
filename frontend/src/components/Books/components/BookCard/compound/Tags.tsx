import TagsList from '../../../../Elements/TagsList/TagsList'
import { useBookCardContext } from './BookCardContext'

interface BookCardTagsProps {
	classNames?: string
}

const BookCardTags = ({ classNames = '' }: BookCardTagsProps) => {
	const book = useBookCardContext()

	return <TagsList tags={book.tags} classNames={`gap-y-1 mb-2 ${classNames}`} />
}

export default BookCardTags
