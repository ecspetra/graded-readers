import { useState } from 'react'
import { getLevelLabel } from '../../../../config/languageLevelFilters'
import { ORIGINAL_TEXT_SOURCE } from '../../../../store/useReaderStore'
import { type BookDetailItem } from '../../../../types/book'

// Значение уровня для оригинального текста книги (у оригинала уровня нет)
const ORIGINAL_LEVEL = 'original'

interface ReadingOption {
	versionId: string | null
	language: string
	level: string
	label: string
	file: string | null
}

// Что можно читать: оригинал книги и все готовые версии.
// lastSource — текст, открытый последним: он выбран при заходе на страницу
export const useReadingOptions = (book: BookDetailItem, lastSource?: string) => {
	const options: ReadingOption[] = [
		{
			versionId: null,
			language: book.language,
			level: ORIGINAL_LEVEL,
			label: 'Original',
			file: book.originalFile,
		},
		...book.gradedVersions
			.filter((v) => v.status === 'done')
			.map((v) => ({
				versionId: v.id,
				language: v.language,
				level: v.level,
				label: getLevelLabel(v.level),
				file: v.file,
			})),
	]

	const initialOption =
		options.find((o) => (o.versionId ?? ORIGINAL_TEXT_SOURCE) === lastSource) ?? options[0]
	const [selectedLanguage, setSelectedLanguage] = useState(initialOption.language)
	const [selectedLevel, setSelectedLevel] = useState(initialOption.level)

	const availableLanguages = [...new Set(options.map((o) => o.language))]
	const levelOptions = options
		.filter((o) => o.language === selectedLanguage)
		.map((o) => ({ value: o.level, label: o.label }))

	const selectedOption =
		options.find((o) => o.language === selectedLanguage && o.level === selectedLevel) ??
		options[0]

	const handleLanguageChange = (language: string) => {
		setSelectedLanguage(language)
		setSelectedLevel(options.find((o) => o.language === language)?.level ?? ORIGINAL_LEVEL)
	}

	const handleDownload = () => {
		if (selectedOption.file) window.open(selectedOption.file, '_blank', 'noopener')
	}

	return {
		selectedLanguage,
		selectedLevel,
		setSelectedLevel,
		availableLanguages,
		levelOptions,
		handleLanguageChange,
		handleDownload,
		canDownload: Boolean(selectedOption.file),
		selectedVersionId: selectedOption.versionId,
		selectedSource: selectedOption.versionId ?? ORIGINAL_TEXT_SOURCE,
		pendingVersionsCount: book.gradedVersions.filter((v) => v.status !== 'done').length,
	}
}
