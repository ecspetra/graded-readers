import { useState } from 'react'
import { getLevelLabel } from '../../../config/languageLevelFilters'
import { type AnyBook } from '../../../types/book'
import Button from '../Button/Button'
import LanguageSelect from '../LanguageSelect/LanguageSelect'
import ModalWrap from '../Modal/ModalWrap'
import SelectField from '../SelectField/SelectField'

interface DownloadBookModalProps {
	book: AnyBook
	onClose: () => void
}

const DownloadBookModal: React.FC<DownloadBookModalProps> = ({ book, onClose }) => {
	// Версии уже пришли вместе с книгой; скачать можно только готовые
	const versions = book.gradedVersions.filter((v) => v.status === 'done' && v.file)
	const [selectedLanguage, setSelectedLanguage] = useState(versions[0]?.language ?? '')
	const [selectedLevel, setSelectedLevel] = useState<string>(versions[0]?.level ?? '')

	const availableLanguages = [...new Set(versions.map((v) => v.language))]
	const levelOptions = versions
		.filter((v) => v.language === selectedLanguage)
		.map((v) => ({ value: v.level, label: getLevelLabel(v.level) }))

	const selectedVersion = versions.find(
		(v) => v.language === selectedLanguage && v.level === selectedLevel,
	)

	const handleLanguageChange = (language: string) => {
		setSelectedLanguage(language)
		setSelectedLevel(versions.find((v) => v.language === language)?.level ?? '')
	}

	const handleConfirm = () => {
		if (!selectedVersion?.file) return
		window.open(selectedVersion.file, '_blank', 'noopener')
		onClose()
	}

	return (
		<ModalWrap
			title={`Download "${book.title}"`}
			onClose={onClose}
			footer={
				<>
					<Button buttonType="default" onClick={onClose}>
						Cancel
					</Button>
					<Button buttonType="primary" onClick={handleConfirm} isDisabled={!selectedVersion}>
						Download
					</Button>
				</>
			}
		>
			{versions.length === 0 ? (
				<div className="py-6 text-ink-muted text-center">
					No downloadable versions available yet
				</div>
			) : (
				<div className="flex sm:flex-row flex-col gap-4 mb-6">
					<LanguageSelect
						availableLanguages={availableLanguages}
						selectedLanguage={selectedLanguage}
						onChange={handleLanguageChange}
						label="Language"
						placeholder=""
						allowClear={false}
					/>
					<SelectField
						options={levelOptions}
						label="Level"
						placeholder=""
						value={selectedLevel}
						onChange={(level) => setSelectedLevel(String(level))}
						allowClear={false}
					/>
				</div>
			)}
		</ModalWrap>
	)
}

export default DownloadBookModal
