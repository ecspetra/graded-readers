import type { EditProfileFormValues } from '../../../types/auth'
import EditProfileForm from '../../Forms/EditProfileForm'
import ModalWrap from '../Modal/ModalWrap'
import ProfileImage from '../SVGElements/ProfileImage'

interface EditProfileModalProps {
	onClose: () => void
	initialValues: EditProfileFormValues
	onSubmit: (values: EditProfileFormValues) => Promise<void>
}

const EditProfileModal = ({ onClose, initialValues, onSubmit }: EditProfileModalProps) => (
	<ModalWrap title="Edit profile">
		<ProfileImage className="mx-auto mb-6" />
		<EditProfileForm
			initialValues={initialValues}
			onSubmit={async (values) => {
				await onSubmit(values)
				onClose()
			}}
			onCancel={onClose}
		/>
	</ModalWrap>
)

export default EditProfileModal
