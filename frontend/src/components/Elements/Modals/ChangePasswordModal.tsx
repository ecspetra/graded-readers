import type { ChangePasswordFormValues } from '../../../types/auth'
import ChangePasswordForm from '../../Forms/ChangePasswordForm'
import ModalWrap from '../Modal/ModalWrap'
import ChangePasswordImage from '../SVGElements/ChangePasswordImage'

interface ChangePasswordModalProps {
	onClose: () => void
	onSubmit: (values: ChangePasswordFormValues) => Promise<void>
}

const ChangePasswordModal = ({ onClose, onSubmit }: ChangePasswordModalProps) => (
	<ModalWrap title="Change password">
		<ChangePasswordImage className="mx-auto mb-6" />
		<ChangePasswordForm
			onSubmit={async (values) => {
				await onSubmit(values)
				onClose()
			}}
			onCancel={onClose}
		/>
	</ModalWrap>
)

export default ChangePasswordModal
