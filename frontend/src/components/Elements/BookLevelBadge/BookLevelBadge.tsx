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
		? 'bg-clear_white card-shadow px-2 py-1 rounded-lg'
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
				iconClassNames={`flex-none text-royal_lilac ${iconSize}`}
				classNames={`text-royal_lilac ${badgeBackground} ${classNames}`}
			>
				New Level
			</Label>
		)
	}

	return (
		<Label
			labelType="bookLevelBadge"
			iconClassNames={`flex-none text-royal_lilac ${iconSize}`}
			classNames={`${badgeBackground} ${textSize} ${classNames}`}
		>
			{lowestLevel}
			{isShowPlusLevel && '+'}
		</Label>
	)
}

export default BookLevelBadge
