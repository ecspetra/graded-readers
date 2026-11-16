import { useEffect, useState } from 'react'
import { getLevelLabel } from '../../../../config/languageLevelFilters'
import { type GradedVersion } from '../../../../types/book'

export const useReadingOptions = (gradedVersions: GradedVersion[]) => {
	const [selectedLanguage, setSelectedLanguage] = useState('')
	const [selectedLevel, setSelectedLevel] = useState('')

	const completedVersions = gradedVersions.filter((v) => v.status === 'done')
	const availableLanguages = [...new Set(completedVersions.map((v) => v.language))]
	const levelOptions = completedVersions
		.filter((v) => v.language === selectedLanguage)
		.map((v) => ({ value: v.level, label: getLevelLabel(v.level) }))

	useEffect(() => {
		if (selectedLanguage) return

		const firstCompleted = gradedVersions.find((v) => v.status === 'done')
		if (firstCompleted) {
			setSelectedLanguage(firstCompleted.language)
			setSelectedLevel(firstCompleted.level)
		}
	}, [gradedVersions, selectedLanguage])

	const handleLanguageChange = (language: string) => {
		setSelectedLanguage(language)
		const levels = completedVersions.filter((v) => v.language === language).map((v) => v.level)
		setSelectedLevel(levels[0] ?? '')
	}

	const selectedVersion = completedVersions.find(
		(v) => v.language === selectedLanguage && v.level === selectedLevel,
	)

	const handleDownload = () => {
		if (!selectedVersion) return
		window.open(selectedVersion.file, '_blank')
	}

	return {
		selectedLanguage,
		selectedLevel,
		setSelectedLevel,
		availableLanguages,
		levelOptions,
		handleLanguageChange,
		handleDownload,
		selectedVersionId: selectedVersion?.id ?? null,
	}
}
