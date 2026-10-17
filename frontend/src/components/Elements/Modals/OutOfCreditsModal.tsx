import Button from '../Button/Button'
import ModalWrap from '../Modal/ModalWrap'
import CreditsPopupImage from '../SVGElements/CreditsPopupImage'

interface OutOfCreditsModalProps {
	onClose: () => void
}

const OutOfCreditsModal: React.FC<OutOfCreditsModalProps> = ({ onClose }) => {
	return (
		<ModalWrap
			title="No Credits left"
			onClose={onClose}
			footer={
				<>
					<Button buttonType="default" onClick={onClose}>
						Cancel
					</Button>
					<Button buttonType="primary" onClick={onClose}>
						Buy Credits
					</Button>
				</>
			}
		>
			<div className="relative flex flex-col justify-center items-center">
				<CreditsPopupImage />
				<p>You’ve used all your conversion Credits.</p>
			</div>
		</ModalWrap>
	)
}

export default OutOfCreditsModal
