import { LANGUAGE_LEVEL } from '../../../config/languageLevelFilters'
import { cn } from '../../../lib/cn'
import type { GradedVersionSummary } from '../../../types/book'
import Label from '../Label/Label'

const LEVEL_ORDER: string[] = Object.keys(LANGUAGE_LEVEL)

interface BookLevelBadgeProps {
	versions: GradedVersionSummary[]
	className?: string
	isNewLevel?: boolean
	hasBackground?: boolean
	isLarge?: boolean
}

const getLowestLevel = (levels: string[]) =>
	[...levels].sort((a, b) => LEVEL_ORDER.indexOf(a) - LEVEL_ORDER.indexOf(b))[0]

const BookLevelBadge = ({
	versions,
	className,
	isNewLevel = false,
	hasBackground = false,
	isLarge = false,
}: BookLevelBadgeProps) => {
	const completedLevels = versions
		.filter(({ status }) => status === 'done')
		.map(({ level }) => level)
	const levels = completedLevels.length > 0 ? completedLevels : versions.map(({ level }) => level)

	if (!isNewLevel && levels.length === 0) return null

	return (
		<Label
			labelType="bookLevelBadge"
			iconClassName={cn('text-accent', isLarge ? 'size-5 -mt-0.5' : 'size-4')}
			className={cn(
				hasBackground && 'bg-raised shadow-card px-2.5 py-1 rounded-full',
				isLarge ? 'text-lg' : 'text-sm',
				isNewLevel && 'text-accent',
				className,
			)}
		>
			{isNewLevel ? 'New Level' : `${getLowestLevel(levels) ?? ''}${levels.length > 1 ? '+' : ''}`}
		</Label>
	)
}

export default BookLevelBadge
