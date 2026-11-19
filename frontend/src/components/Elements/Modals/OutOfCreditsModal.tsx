import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import Button from '../Button/Button'
import ModalWrap from '../Modal/ModalWrap'
import CreditsPopupImage from '../SVGElements/CreditsPopupImage'

interface OutOfCreditsModalProps {
	onClose: () => void
}

const OutOfCreditsModal: React.FC<OutOfCreditsModalProps> = ({ onClose }) => {
	const navigate = useNavigate()
	const { conversionsLimit } = useAuth()

	const handleLearnMore = () => {
		onClose()
		navigate(ROUTES.CONVERSIONS)
	}

	return (
		<ModalWrap
			title="No free conversions left"
			onClose={onClose}
			footer={
				<>
					<Button buttonType="default" onClick={onClose}>
						Close
					</Button>
					<Button buttonType="primary" onClick={handleLearnMore}>
						Learn more
					</Button>
				</>
			}
		>
			<div className="relative flex flex-col justify-center items-center text-center">
				<CreditsPopupImage />
				<p>
					You’ve used all {conversionsLimit} free conversions. You can still read your converted
					books and the Public Library.
				</p>
			</div>
		</ModalWrap>
	)
}

export default OutOfCreditsModal
