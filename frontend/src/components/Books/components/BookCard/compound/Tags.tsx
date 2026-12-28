import { formatTag } from '../../../../../handlers/bookHandlers'
import { cn } from '../../../../../lib/cn'
import Label from '../../../../Elements/Label/Label'
import { useBookCardContext } from './BookCardContext'

interface BookCardTagsProps {
	className?: string
}

const CHIP_CLASS_NAME = 'flex-initial min-w-0 px-2 py-0.5 text-xs'

const BookCardTags = ({ className }: BookCardTagsProps) => {
	const { tags } = useBookCardContext()
	if (!tags.length) return null

	// "Fiction" says the least, so it goes last where "+N" hides it first
	const sorted = [...tags].sort((a, b) => Number(a === 'fiction') - Number(b === 'fiction'))

	return (
		<span
			className={cn('flex items-center gap-1 mt-2', className)}
			title={sorted.map(formatTag).join(', ')}
		>
			{sorted.slice(0, 2).map((tag, index) => (
				<Label
					key={tag}
					labelType="genre"
					className={cn(CHIP_CLASS_NAME, index > 0 && 'hidden sm:inline-flex')}
				>
					<span className="truncate">{formatTag(tag)}</span>
				</Label>
			))}
			{/* Narrow cards fit one chip, wider ones two, so each has its own count */}
			{sorted.length > 1 && (
				<span className="sm:hidden flex-none text-ink-muted text-xs">+{sorted.length - 1}</span>
			)}
			{sorted.length > 2 && (
				<span className="hidden sm:inline flex-none text-ink-muted text-xs">
					+{sorted.length - 2}
				</span>
			)}
		</span>
	)
}

export default BookCardTags
