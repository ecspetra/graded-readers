import { useEffect } from 'react'
import { useAuth } from '../../../hooks/useAuth'
import { useOpenModal } from '../../../hooks/useOpenModal'
import { useModalStore } from '../../../store/useModalStore'
import AuthForm, { type AuthResult } from '../../Forms/AuthForm'
import Title from '../../Title/Title'
import ModalWrap from '../Modal/ModalWrap'
import LogoImage from '../SVGElements/LogoImage'

interface AuthModalProps {
	onClose: () => void
}

const AuthModal = ({ onClose }: AuthModalProps) => {
	const { user } = useAuth()
	const pendingModal = useModalStore((state) => state.pendingModal)
	const setPendingModal = useModalStore((state) => state.setPendingModal)
	const openModal = useOpenModal()

	useEffect(() => {
		if (!user || !pendingModal) return
		setPendingModal(null)
		openModal(pendingModal.name, pendingModal.props)
	}, [user, pendingModal, setPendingModal, openModal])

	const handleSuccess = (result: AuthResult) => {
		if (result === 'verify_email') setPendingModal(null)
		if (result === 'verify_email' || !pendingModal) onClose()
	}

	return (
		<ModalWrap>
			<div className="flex flex-wrap justify-center items-center gap-2 mt-4 mb-8">
				<Title titleType="h5" as="h2">
					Sign in with
				</Title>
				<LogoImage />
			</div>
			<AuthForm isShowTitle={false} onSuccess={handleSuccess} />
		</ModalWrap>
	)
}

export default AuthModal
