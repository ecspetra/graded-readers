import { cn } from '../../../../../lib/cn'
import BookLevelBadge from '../../../../Elements/BookLevelBadge/BookLevelBadge'
import { useBookCardContext } from './BookCardContext'

interface BookCardLevelBadgeProps {
	className?: string
	hasBackground?: boolean
	isOverlay?: boolean
}

const BookCardLevelBadge = ({
	className,
	hasBackground = true,
	isOverlay = false,
}: BookCardLevelBadgeProps) => {
	const { gradedVersions } = useBookCardContext()

	return (
		<BookLevelBadge
			versions={gradedVersions}
			hasBackground={hasBackground}
			className={cn(isOverlay && 'top-3 left-3 absolute', className)}
		/>
	)
}

export default BookCardLevelBadge
