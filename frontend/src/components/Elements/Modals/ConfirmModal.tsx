import { type ReactNode, useState } from 'react'
import { getApiErrorMessages } from '../../../api/errors'
import Button from '../Button/Button'
import FormMessage from '../FormMessage/FormMessage'
import ModalWrap from '../Modal/ModalWrap'

interface ConfirmModalProps {
	title: ReactNode
	children: ReactNode
	confirmText?: string
	cancelText?: string
	onConfirm: () => Promise<void>
	onClose: () => void
}

const ConfirmModal = ({
	title,
	children,
	confirmText = 'Delete',
	cancelText = 'Cancel',
	onConfirm,
	onClose,
}: ConfirmModalProps) => {
	const [isPending, setIsPending] = useState(false)
	const [errors, setErrors] = useState<string[]>([])

	const handleConfirm = async () => {
		setIsPending(true)
		setErrors([])
		try {
			await onConfirm()
			onClose()
		} catch (error) {
			setErrors(getApiErrorMessages(error))
			setIsPending(false)
		}
	}

	return (
		<ModalWrap
			title={title}
			footer={
				<>
					<Button variant="default" onClick={onClose} disabled={isPending}>
						{cancelText}
					</Button>
					<Button variant="primary" onClick={() => void handleConfirm()} isLoading={isPending}>
						{confirmText}
					</Button>
				</>
			}
		>
			{children}
			{errors.length > 0 && <FormMessage type="error" message={errors} className="mt-4" />}
		</ModalWrap>
	)
}

export default ConfirmModal
