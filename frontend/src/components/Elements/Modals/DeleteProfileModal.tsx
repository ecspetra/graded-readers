import { type Profile } from '../../../types/auth'
import Button from '../Button/Button'
import ModalWrap from '../Modal/ModalWrap'

interface DeleteProfileModalProps {
	profile: Profile
	onConfirm: (id: number) => void
	onClose: () => void
}

const DeleteProfileModal: React.FC<DeleteProfileModalProps> = ({ profile, onConfirm, onClose }) => {
	return (
		<ModalWrap
			title={
				<>
					Are you sure you want to delete {profile.firstName} {profile.lastName} profile?
				</>
			}
			onClose={onClose}
			footer={
				<>
					<Button buttonType="default" onClick={onClose}>
						Cancel
					</Button>
					<Button buttonType="primary" onClick={() => onConfirm(profile.id)}>
						Delete
					</Button>
				</>
			}
		>
			<p>This profile will be permanently deleted and won’t be available again.</p>
		</ModalWrap>
	)
}

export default DeleteProfileModal
