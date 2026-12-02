import { cn } from '../../../../../lib/cn'
import TagsList from '../../../../Elements/TagsList/TagsList'
import { useBookCardContext } from './BookCardContext'

interface BookCardTagsProps {
	className?: string
}

const BookCardTags = ({ className }: BookCardTagsProps) => {
	const { tags } = useBookCardContext()
	if (!tags.length) return null
	return <TagsList tags={tags} className={cn('gap-y-1 mb-2', className)} />
}

export default BookCardTags
