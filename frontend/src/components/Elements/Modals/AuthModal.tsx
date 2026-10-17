import { useEffect } from 'react'
import { useAuth } from '../../../hooks/useAuth'
import { useOpenModal } from '../../../hooks/useOpenModal'
import { useModalStore } from '../../../store/useModalStore'
import AuthForm from '../../Forms/AuthForm'
import Title from '../../Title/Title'
import ModalWrap from '../Modal/ModalWrap'
import LogoImage from '../SVGElements/LogoImage'

interface AuthModalProps {
	onClose: () => void
}

const AuthModal: React.FC<AuthModalProps> = ({ onClose }) => {
	const { user } = useAuth()
	const pendingModal = useModalStore((state) => state.pendingModal)
	const setPendingModal = useModalStore((state) => state.setPendingModal)
	const openModal = useOpenModal()

	// Once the user signs in, resume whatever modal originally triggered the
	// auth gate (re-running its guard, so e.g. an unverified email chains
	// straight into the verify-email modal instead of the original target).
	useEffect(() => {
		if (!user || !pendingModal) return
		setPendingModal(null)
		openModal(pendingModal.name as never, pendingModal.props as never)
	}, [user, pendingModal, setPendingModal, openModal])

	return (
		<ModalWrap onClose={onClose}>
			<div className="flex justify-center items-center mt-4 mb-8">
				<Title titleType="h5" classNames="mr-2">
					Sign in with
				</Title>
				<LogoImage />
			</div>
			<AuthForm isShowTitle={false} />
		</ModalWrap>
	)
}

export default AuthModal
