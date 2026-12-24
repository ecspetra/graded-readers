import { useState } from 'react'
import { getLevelLabel } from '../../../../config/languageLevelFilters'
import { isVersionInProgress } from '../../../../handlers/bookHandlers'
import { ORIGINAL_TEXT_SOURCE } from '../../../../store/useReaderStore'
import type { BookDetailItem } from '../../../../types/book'

const ORIGINAL_LEVEL = 'original'

export interface ReadingOption {
	versionId: string | null
	language: string
	level: string
	label: string
	file: string | null
}

const getReadingOptions = (book: BookDetailItem): ReadingOption[] => [
	{
		versionId: null,
		language: book.language,
		level: ORIGINAL_LEVEL,
		label: book.level ? `Original · ${book.level}` : 'Original',
		file: book.originalFile,
	},
	...book.gradedVersions
		.filter((version) => version.status === 'done')
		.map((version) => ({
			versionId: version.id,
			language: version.language,
			level: version.level,
			label: getLevelLabel(version.level),
			file: version.file,
		})),
]

const toSourceKey = (option: ReadingOption) => option.versionId ?? ORIGINAL_TEXT_SOURCE

export const useReadingOptions = (book: BookDetailItem, lastSource?: string) => {
	const options = getReadingOptions(book)
	const [original] = options as [ReadingOption, ...ReadingOption[]]

	const [initialOption] = useState(
		() => options.find((option) => toSourceKey(option) === lastSource) ?? original,
	)
	const [selectedLanguage, setSelectedLanguage] = useState(initialOption.language)
	const [selectedLevel, setSelectedLevel] = useState(initialOption.level)

	const selectedOption =
		options.find(
			(option) => option.language === selectedLanguage && option.level === selectedLevel,
		) ?? original

	const handleLanguageChange = (language: string) => {
		setSelectedLanguage(language)
		setSelectedLevel(
			options.find((option) => option.language === language)?.level ?? ORIGINAL_LEVEL,
		)
	}

	return {
		selectedLanguage,
		selectedLevel,
		setSelectedLevel,
		languages: [...new Set(options.map((option) => option.language))],
		levelOptions: options
			.filter((option) => option.language === selectedLanguage)
			.map((option) => ({ value: option.level, label: option.label })),
		handleLanguageChange,
		selectedOption,
		selectedSource: toSourceKey(selectedOption),
		pendingVersionsCount: book.gradedVersions.filter(isVersionInProgress).length,
	}
}
