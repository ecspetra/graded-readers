import { LANGUAGE_LEVEL } from '../../../config/languageLevelFilters'
import { type GradedVersionSummary } from '../../../types/book'
import Label from '../Label/Label'

const LEVEL_ORDER = Object.keys(LANGUAGE_LEVEL)

interface BookLevelBadgeProps {
	level: GradedVersionSummary[]
	classNames?: string
	isBookLevelsUpdated?: boolean
	isShowBackground?: boolean
	isHeaderLevelBadge?: boolean
}

const BookLevelBadge: React.FC<BookLevelBadgeProps> = ({
	level = [],
	classNames = '',
	isBookLevelsUpdated = false,
	isShowBackground = false,
	isHeaderLevelBadge = false,
}) => {
	const completedLevels = level
		.filter((version) => version.status === 'done')
		.map((version) => version.level)

	const displayedLevels =
		completedLevels.length > 0 ? completedLevels : level.map((version) => version.level)

	const isShowPlusLevel = displayedLevels.length > 1

	const badgeBackground = isShowBackground
		? 'bg-raised card-shadow px-2.5 py-1 rounded-full'
		: 'bg-transparent'

	const textSize = isHeaderLevelBadge ? 'text-lg' : 'text-sm'
	const iconSize = isHeaderLevelBadge ? 'size-5 -mt-0.5' : 'size-4'

	const lowestLevel = [...displayedLevels].sort(
		(a, b) => LEVEL_ORDER.indexOf(a) - LEVEL_ORDER.indexOf(b),
	)[0]

	if (isBookLevelsUpdated) {
		return (
			<Label
				labelType="bookLevelBadge"
				iconClassNames={`flex-none text-accent ${iconSize}`}
				classNames={`text-accent ${badgeBackground} ${classNames}`}
			>
				New Level
			</Label>
		)
	}

	return (
		<Label
			labelType="bookLevelBadge"
			iconClassNames={`flex-none text-accent ${iconSize}`}
			classNames={`${badgeBackground} ${textSize} ${classNames}`}
		>
			{lowestLevel}
			{isShowPlusLevel && '+'}
		</Label>
	)
}

export default BookLevelBadge
