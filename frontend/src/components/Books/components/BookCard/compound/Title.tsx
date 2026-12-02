import { cn } from '../../../../../lib/cn'
import Title from '../../../../Title/Title'
import { useBookCardContext } from './BookCardContext'

interface BookCardTitleProps {
	isCompact?: boolean
	className?: string
}

const BookCardTitle = ({ isCompact = false, className }: BookCardTitleProps) => {
	const { title } = useBookCardContext()

	return (
		<Title
			titleType="h5"
			as="h3"
			className={cn('break-words line-clamp-2', isCompact && 'text-sm', className)}
		>
			{title}
		</Title>
	)
}

export default BookCardTitle
