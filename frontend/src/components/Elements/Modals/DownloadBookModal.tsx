import { useEffect, useState } from 'react'
import { getGradedVersionsApi } from '../../../api/books'
import { useToastApi } from '../../../api/toast-api'
import { getLevelLabel } from '../../../config/languageLevelFilters'
import { type AnyBook, type GradedVersion } from '../../../types/book'
import Button from '../Button/Button'
import LanguageSelect from '../LanguageSelect/LanguageSelect'
import ModalWrap from '../Modal/ModalWrap'
import SelectField from '../SelectField/SelectField'

interface DownloadBookModalProps {
	book: AnyBook
	onClose: () => void
}

const DownloadBookModal: React.FC<DownloadBookModalProps> = ({ book, onClose }) => {
	const { toast } = useToastApi()
	const [isLoading, setIsLoading] = useState(true)
	const [gradedVersions, setGradedVersions] = useState<GradedVersion[]>([])
	const [selectedLanguage, setSelectedLanguage] = useState('')
	const [selectedLevel, setSelectedLevel] = useState('')

	useEffect(() => {
		if (!book?.id) return

		setIsLoading(true)

		getGradedVersionsApi(book.id)
			.then((versions) => {
				const completedVersions = versions.filter((v) => v.status === 'done')
				setGradedVersions(completedVersions)

				const firstCompleted = completedVersions[0]
				setSelectedLanguage(firstCompleted?.language ?? '')
				setSelectedLevel(firstCompleted?.level ?? '')
			})
			.catch(() => {
				setGradedVersions([])
				toast.error('Failed to load download options')
			})
			.finally(() => setIsLoading(false))
	}, [book?.id])

	const availableLanguages = [...new Set(gradedVersions.map((v) => v.language))]
	const levelOptions = gradedVersions
		.filter((v) => v.language === selectedLanguage)
		.map((v) => ({ value: v.level, label: getLevelLabel(v.level) }))

	const selectedVersion = gradedVersions.find(
		(v) => v.language === selectedLanguage && v.level === selectedLevel,
	)

	const handleLanguageChange = (language: string) => {
		setSelectedLanguage(language)
		const levels = gradedVersions.filter((v) => v.language === language).map((v) => v.level)
		setSelectedLevel(levels[0] ?? '')
	}

	const handleConfirm = () => {
		if (!selectedVersion) return

		window.open(selectedVersion.file.url, '_blank')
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
					<Button buttonType="primary" onClick={handleConfirm}>
						Download
					</Button>
				</>
			}
		>
			{isLoading ? (
				<div className="py-6 text-text_secondary_color text-center">Loading options…</div>
			) : gradedVersions.length === 0 ? (
				<div className="py-6 text-text_secondary_color text-center">
					No downloadable versions available yet
				</div>
			) : (
				<div className="flex gap-4 mb-6">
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
