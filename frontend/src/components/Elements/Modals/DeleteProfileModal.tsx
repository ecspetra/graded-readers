import { useState } from 'react'
import { getApiErrorMessages } from '../../../api/auth'
import Button from '../Button/Button'
import FormMessage from '../FormMessage/FormMessage'
import ModalWrap from '../Modal/ModalWrap'

interface DeleteProfileModalProps {
	onConfirm: () => Promise<void>
	onClose: () => void
}

const DeleteProfileModal = ({ onConfirm, onClose }: DeleteProfileModalProps) => {
	const [isDeleting, setIsDeleting] = useState(false)
	const [errors, setErrors] = useState<string[]>([])

	const handleDelete = async () => {
		setIsDeleting(true)
		setErrors([])
		try {
			await onConfirm()
			onClose()
		} catch (error) {
			setErrors(getApiErrorMessages(error))
			setIsDeleting(false)
		}
	}

	return (
		<ModalWrap
			title="Delete your account?"
			onClose={onClose}
			footer={
				<>
					<Button buttonType="default" onClick={onClose}>
						Cancel
					</Button>
					<Button buttonType="primary" onClick={() => void handleDelete()} isLoading={isDeleting}>
						Delete
					</Button>
				</>
			}
		>
			<p className="mb-4">
				Your account, uploaded books, their versions and saved words will be permanently deleted.
			</p>
			{errors.length > 0 && <FormMessage type="error" message={errors} />}
		</ModalWrap>
	)
}

export default DeleteProfileModal
