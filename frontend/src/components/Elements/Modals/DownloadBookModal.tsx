import { useState } from 'react'
import { getLevelLabel } from '../../../config/languageLevelFilters'
import { getDownloadableVersions } from '../../../handlers/bookHandlers'
import type { AnyBook } from '../../../types/book'
import { openInNewTab } from '../../../utils/file'
import Button from '../Button/Button'
import LanguageSelect from '../LanguageSelect/LanguageSelect'
import ModalWrap from '../Modal/ModalWrap'
import SelectField from '../SelectField/SelectField'

interface DownloadBookModalProps {
	book: AnyBook
	onClose: () => void
}

const DownloadBookModal = ({ book, onClose }: DownloadBookModalProps) => {
	const versions = getDownloadableVersions(book.gradedVersions)
	const [selectedLanguage, setSelectedLanguage] = useState(versions[0]?.language ?? '')
	const [selectedLevel, setSelectedLevel] = useState<string>(versions[0]?.level ?? '')

	const languages = [...new Set(versions.map((version) => version.language))]
	const levelOptions = versions
		.filter((version) => version.language === selectedLanguage)
		.map((version) => ({ value: version.level, label: getLevelLabel(version.level) }))

	const selectedVersion = versions.find(
		(version) => version.language === selectedLanguage && version.level === selectedLevel,
	)

	const handleLanguageChange = (language: string) => {
		setSelectedLanguage(language)
		setSelectedLevel(versions.find((version) => version.language === language)?.level ?? '')
	}

	const handleConfirm = () => {
		openInNewTab(selectedVersion?.file)
		onClose()
	}

	return (
		<ModalWrap
			title={`Download “${book.title}”`}
			footer={
				<>
					<Button variant="default" onClick={onClose}>
						Cancel
					</Button>
					<Button variant="primary" onClick={handleConfirm} disabled={!selectedVersion}>
						Download
					</Button>
				</>
			}
		>
			{versions.length === 0 ? (
				<p className="py-6 text-ink-muted text-center">No downloadable versions available yet</p>
			) : (
				<div className="flex sm:flex-row flex-col gap-4">
					<LanguageSelect
						languages={languages}
						value={selectedLanguage}
						onChange={handleLanguageChange}
						label="Language"
						allowClear={false}
					/>
					<SelectField
						options={levelOptions}
						label="Level"
						value={selectedLevel}
						onChange={setSelectedLevel}
						allowClear={false}
					/>
				</div>
			)}
		</ModalWrap>
	)
}

export default DownloadBookModal
