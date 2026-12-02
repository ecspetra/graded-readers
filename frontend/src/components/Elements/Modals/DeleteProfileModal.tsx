import ConfirmModal from './ConfirmModal'

interface DeleteProfileModalProps {
	onConfirm: () => Promise<void>
	onClose: () => void
}

const DeleteProfileModal = ({ onConfirm, onClose }: DeleteProfileModalProps) => (
	<ConfirmModal title="Delete your account?" onConfirm={onConfirm} onClose={onClose}>
		<p>Your account, uploaded books, their versions and saved words will be permanently deleted.</p>
	</ConfirmModal>
)

export default DeleteProfileModal
