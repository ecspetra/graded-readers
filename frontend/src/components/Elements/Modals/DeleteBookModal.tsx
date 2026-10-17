import { useState } from 'react'
import { LANGUAGE_LEVEL } from '../../../config/languageLevelFilters'
import { useThemeContext } from '../../../context/ThemeContext'
import { getLanguageName } from '../../../handlers/languageHandlers'
import { type AnyBook } from '../../../types/book'
import Button from '../Button/Button'
import LanguageSelect from '../LanguageSelect/LanguageSelect'
import ModalWrap from '../Modal/ModalWrap'
import CustomRadioOptions from '../RadioOptions/RadioOptions'

interface DeleteBookModalProps {
	book: AnyBook
	onConfirm: (language: string, level: string) => void
	onClose: () => void
}

const DeleteBookModal: React.FC<DeleteBookModalProps> = ({ book, onConfirm, onClose }) => {
	const { isLightTheme } = useThemeContext()
	const [step, setStep] = useState<1 | 2>(1)

	const [selectedLanguage, setSelectedLanguage] = useState<keyof NonNullable<typeof book.levels>>(
		book.languages?.[0] as keyof NonNullable<typeof book.levels>,
	)

	const bookAvailableLevel = Object.entries(LANGUAGE_LEVEL)
		.filter(([level]) => book.levels?.[selectedLanguage]?.includes(level))
		.map(([value, label]) => ({
			value,
			label,
		}))

	const [selectedLevel, setSelectedLevel] = useState<string>(bookAvailableLevel[0]?.value)

	const hasMultipleOptions =
		Object.keys(book?.levels ?? {}).length > 1 ||
		Object.values(book?.levels ?? {}).some((levels) => levels.length > 1)

	if (hasMultipleOptions && step === 1) {
		return (
			<ModalWrap
				title="Choose version you want to delete"
				onClose={onClose}
				footer={
					<>
						<Button buttonType="default" onClick={onClose}>
							Cancel
						</Button>
						<Button buttonType="primary" onClick={() => setStep(2)}>
							Next
						</Button>
					</>
				}
			>
				<div className="flex justify-center items-center gap-4 mb-7">
					<LanguageSelect
						availableLanguages={book.languages ?? []}
						selectedLanguage={selectedLanguage}
						onChange={(lang) => setSelectedLanguage(lang as keyof NonNullable<typeof book.levels>)}
					/>
					<CustomRadioOptions
						options={bookAvailableLevel}
						defaultValue={bookAvailableLevel[0]?.value}
						onChange={(value) => setSelectedLevel(value)}
						classNames={`${isLightTheme ? 'border-l-pale_gray' : 'border-l-iron_gray'} pl-4 border-l`}
					/>
				</div>
			</ModalWrap>
		)
	}

	return (
		<ModalWrap
			title={
				<>
					Are you sure you want to delete {book.title}{' '}
					{`(${getLanguageName(selectedLanguage, book.languages ?? [])}, ${selectedLevel})`}?
				</>
			}
			onClose={onClose}
			footer={
				<>
					<Button buttonType="default" onClick={onClose}>
						Cancel
					</Button>
					<Button buttonType="primary" onClick={() => onConfirm(selectedLanguage, selectedLevel)}>
						Delete
					</Button>
				</>
			}
		>
			<p>This book version will be permanently deleted and won’t be available again.</p>
		</ModalWrap>
	)
}

export default DeleteBookModal
