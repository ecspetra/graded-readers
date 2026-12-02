import { useState } from 'react'
import { getLevelLabel } from '../../../config/languageLevelFilters'
import { getLanguageName } from '../../../handlers/languageHandlers'
import type { AnyBook, GradedVersion } from '../../../types/book'
import Button from '../Button/Button'
import ModalWrap from '../Modal/ModalWrap'
import RadioOptions from '../RadioOptions/RadioOptions'
import ConfirmModal from './ConfirmModal'

interface DeleteBookModalProps {
	book: AnyBook
	onConfirm: (versionId: string | null) => Promise<void>
	onClose: () => void
}

const WHOLE_BOOK = 'whole-book'

const getVersionLabel = (version: GradedVersion) =>
	`${getLanguageName(version.language)}, ${getLevelLabel(version.level)}`

const DeleteBookModal = ({ book, onConfirm, onClose }: DeleteBookModalProps) => {
	const versions = book.gradedVersions
	const [isChoosing, setIsChoosing] = useState(versions.length > 0)
	const [selected, setSelected] = useState(WHOLE_BOOK)

	const selectedVersion = versions.find((version) => version.id === selected)

	if (isChoosing) {
		return (
			<ModalWrap
				title="What do you want to delete?"
				footer={
					<>
						<Button variant="default" onClick={onClose}>
							Cancel
						</Button>
						<Button variant="primary" onClick={() => setIsChoosing(false)}>
							Next
						</Button>
					</>
				}
			>
				<RadioOptions
					ariaLabel="What to delete"
					options={[
						{ value: WHOLE_BOOK, label: 'The whole book with all versions' },
						...versions.map((version) => ({ value: version.id, label: getVersionLabel(version) })),
					]}
					value={selected}
					onChange={setSelected}
					className="flex flex-col gap-3"
				/>
			</ModalWrap>
		)
	}

	return (
		<ConfirmModal
			title={
				selectedVersion
					? `Delete the ${getVersionLabel(selectedVersion)} version of ${book.title}?`
					: `Delete ${book.title}?`
			}
			onConfirm={() => onConfirm(selectedVersion?.id ?? null)}
			onClose={onClose}
		>
			<p>
				{selectedVersion
					? 'This version will be permanently deleted.'
					: 'The book and all its versions will be permanently deleted.'}{' '}
				Used conversions are not refunded.
			</p>
		</ConfirmModal>
	)
}

export default DeleteBookModal
