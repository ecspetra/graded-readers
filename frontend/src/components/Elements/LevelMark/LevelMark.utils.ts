import { LANGUAGE_LEVEL, type LANGUAGE_LEVEL_KEY } from '../../../config/languageLevelFilters'
import { type GradedVersionSummary } from '../../../types/book'

export const LEVEL_ORDER = Object.keys(LANGUAGE_LEVEL) as LANGUAGE_LEVEL_KEY[]

export const sortLevels = (levels: string[]) =>
	[...new Set(levels)].sort(
		(a, b) =>
			LEVEL_ORDER.indexOf(a as LANGUAGE_LEVEL_KEY) - LEVEL_ORDER.indexOf(b as LANGUAGE_LEVEL_KEY),
	)

// Показываем готовые версии; пока ни одна не готова — все запрошенные
export const getDisplayedLevels = (versions: GradedVersionSummary[] = []) => {
	const completed = versions.filter((version) => version.status === 'done')
	return sortLevels((completed.length > 0 ? completed : versions).map((version) => version.level))
}
