import { type ChangePasswordFormValues } from '../../../types/auth'
import ChangePasswordForm from '../../Forms/ChangePasswordForm'
import ModalWrap from '../Modal/ModalWrap'
import ChangePasswordImage from '../SVGElements/ChangePasswordImage'

interface ChangePasswordModalProps {
	onClose: () => void
	onSubmit: (values: ChangePasswordFormValues) => Promise<void>
}

const ChangePasswordModal: React.FC<ChangePasswordModalProps> = ({ onClose, onSubmit }) => {
	const handleSubmit = async (values: ChangePasswordFormValues) => {
		await onSubmit(values)
		onClose()
	}

	return (
		<ModalWrap title="Change password" onClose={onClose}>
			<ChangePasswordImage classNames="mx-auto mb-6" />
			<ChangePasswordForm onSubmit={handleSubmit} onCancel={onClose} />
		</ModalWrap>
	)
}

export default ChangePasswordModal
