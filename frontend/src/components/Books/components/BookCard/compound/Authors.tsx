import { formatAuthors } from '../../../../../handlers/bookHandlers'
import { cn } from '../../../../../lib/cn'
import { useBookCardContext } from './BookCardContext'

interface BookCardAuthorsProps {
	className?: string
}

const BookCardAuthors = ({ className }: BookCardAuthorsProps) => {
	const { authors } = useBookCardContext()
	if (!authors.length) return null

	return (
		<span className={cn('block font-semibold text-ink-muted text-sm truncate', className)}>
			{formatAuthors(authors)}
		</span>
	)
}

export default BookCardAuthors
