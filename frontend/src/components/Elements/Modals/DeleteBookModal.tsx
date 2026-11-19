import { useState } from 'react'
import { getLevelLabel } from '../../../config/languageLevelFilters'
import { getLanguageName } from '../../../handlers/languageHandlers'
import { type AnyBook } from '../../../types/book'
import Button from '../Button/Button'
import ModalWrap from '../Modal/ModalWrap'
import CustomRadioOptions from '../RadioOptions/RadioOptions'

interface DeleteBookModalProps {
	book: AnyBook
	// null — удалить книгу целиком, иначе одну её версию
	onConfirm: (versionId: string | null) => Promise<void>
	onClose: () => void
}

const WHOLE_BOOK = 'whole-book'

const DeleteBookModal: React.FC<DeleteBookModalProps> = ({ book, onConfirm, onClose }) => {
	const versions = book.gradedVersions
	const [step, setStep] = useState<1 | 2>(versions.length ? 1 : 2)
	const [selected, setSelected] = useState<string>(WHOLE_BOOK)
	const [isDeleting, setIsDeleting] = useState(false)

	const selectedVersion = versions.find((v) => v.id === selected)
	const versionLabel = (v: (typeof versions)[number]) =>
		`${getLanguageName(v.language, [v.language])}, ${getLevelLabel(v.level)}`

	const options = [
		{ value: WHOLE_BOOK, label: 'The whole book with all versions' },
		...versions.map((v) => ({ value: v.id, label: versionLabel(v) })),
	]

	const handleDelete = async () => {
		setIsDeleting(true)
		try {
			await onConfirm(selectedVersion ? selectedVersion.id : null)
			onClose()
		} finally {
			setIsDeleting(false)
		}
	}

	if (step === 1) {
		return (
			<ModalWrap
				title="What do you want to delete?"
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
				<CustomRadioOptions
					options={options}
					value={selected}
					onChange={setSelected}
					classNames="flex flex-col gap-3 mb-7"
				/>
			</ModalWrap>
		)
	}

	return (
		<ModalWrap
			title={
				selectedVersion
					? `Delete the ${versionLabel(selectedVersion)} version of ${book.title}?`
					: `Delete ${book.title}?`
			}
			onClose={onClose}
			footer={
				<>
					<Button buttonType="default" onClick={onClose}>
						Cancel
					</Button>
					<Button buttonType="primary" onClick={handleDelete} isLoading={isDeleting}>
						Delete
					</Button>
				</>
			}
		>
			<p>
				{selectedVersion
					? 'This version will be permanently deleted. Used conversions are not refunded.'
					: 'The book and all its versions will be permanently deleted. Used conversions are not refunded.'}
			</p>
		</ModalWrap>
	)
}

export default DeleteBookModal
