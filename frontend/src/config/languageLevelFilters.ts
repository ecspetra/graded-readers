export const LANGUAGE_LEVEL = {
	A1: 'Beginner',
	A2: 'Elementary',
	B1: 'Intermediate',
	B2: 'Upper-Intermediate',
	C1: 'Advanced',
	C2: 'Proficient',
} as const

export const LANGUAGE_LEVEL_FILTER = [
	{ label: 'All', value: 'All' },
	{ label: 'A1', value: 'A1' },
	{ label: 'A2', value: 'A2' },
	{ label: 'B1', value: 'B1' },
	{ label: 'B2', value: 'B2' },
	{ label: 'C1', value: 'C1' },
	{ label: 'C2', value: 'C2' },
]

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
