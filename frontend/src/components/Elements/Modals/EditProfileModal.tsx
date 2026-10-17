import { type EditProfileFormValues } from '../../../types/auth'
import EditProfileForm from '../../Forms/EditProfileForm'
import ModalWrap from '../Modal/ModalWrap'
import ProfileImage from '../SVGElements/ProfileImage'

interface EditProfileModalProps {
	onClose: () => void
	initialValues: EditProfileFormValues
	onSubmit: (values: EditProfileFormValues) => Promise<void>
}

const EditProfileModal: React.FC<EditProfileModalProps> = ({
	onClose,
	initialValues,
	onSubmit,
}) => {
	const handleSubmit = async (values: EditProfileFormValues) => {
		await onSubmit(values)
		onClose()
	}

	return (
		<ModalWrap title="Edit profile" onClose={onClose}>
			<ProfileImage classNames="mx-auto mb-6" />
			<EditProfileForm initialValues={initialValues} onSubmit={handleSubmit} onCancel={onClose} />
		</ModalWrap>
	)
}

export default EditProfileModal
