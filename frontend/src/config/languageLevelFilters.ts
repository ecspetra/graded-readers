export const LANGUAGE_LEVEL = {
	A1: 'Beginner',
	A2: 'Elementary',
	B1: 'Intermediate',
	B2: 'Upper-Intermediate',
	C1: 'Advanced',
	C2: 'Proficient',
} as const

export type LANGUAGE_LEVEL_KEY = keyof typeof LANGUAGE_LEVEL

export const getLevelLabel = (level?: string): string => {
	if (!level) return '—'
	return [LANGUAGE_LEVEL[level as LANGUAGE_LEVEL_KEY], level].filter(Boolean).join(' ')
}

export const LANGUAGE_LEVEL_RADIO_OPTIONS = Object.keys(LANGUAGE_LEVEL).map((key) => ({
	label: key,
	value: key,
})) as {
	label: LANGUAGE_LEVEL_KEY
	value: LANGUAGE_LEVEL_KEY
}[]
