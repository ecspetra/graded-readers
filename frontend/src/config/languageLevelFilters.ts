export const LANGUAGE_LEVEL = {
	A1: 'Beginner',
	A2: 'Elementary',
	B1: 'Intermediate',
	B2: 'Upper-Intermediate',
	C1: 'Advanced',
	C2: 'Proficient',
} as const

export type LanguageLevel = keyof typeof LANGUAGE_LEVEL

export const DEFAULT_LANGUAGE_LEVEL: LanguageLevel = 'A1'

export const isLanguageLevel = (level: string): level is LanguageLevel =>
	Object.hasOwn(LANGUAGE_LEVEL, level)

export const getLevelLabel = (level?: string): string => {
	if (!level) return '—'
	return isLanguageLevel(level) ? `${LANGUAGE_LEVEL[level]} ${level}` : level
}

export const LANGUAGE_LEVEL_RADIO_OPTIONS = (Object.keys(LANGUAGE_LEVEL) as LanguageLevel[]).map(
	(level) => ({ label: level, value: level }),
)
