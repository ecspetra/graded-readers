import ModalWrap from '../Modal/ModalWrap'

interface VerifyEmailModalProps {
	onClose: () => void
}

const VerifyEmailModal: React.FC<VerifyEmailModalProps> = ({ onClose }) => {
	return (
		<ModalWrap title="Verify Email" onClose={onClose}>
			<p>Please check your inbox and verify your email address to continue.</p>
		</ModalWrap>
	)
}

export default VerifyEmailModal
