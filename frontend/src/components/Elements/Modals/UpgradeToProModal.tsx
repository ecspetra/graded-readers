import Title from '../../Title/Title'
import Button from '../Button/Button'
import ModalWrap from '../Modal/ModalWrap'
import UpgradeToProImage from '../SVGElements/UpgradeToProImage'

interface UpgradeToProModalProps {
	onClose: () => void
}

const UpgradeToProModal: React.FC<UpgradeToProModalProps> = ({ onClose }) => {
	return (
		<ModalWrap
			onClose={onClose}
			footer={
				<>
					<Button buttonType="default" onClick={onClose}>
						Cancel
					</Button>
					<Button buttonType="primary" onClick={onClose}>
						Upgrade to PRO
					</Button>
				</>
			}
		>
			<div className="flex flex-col justify-center items-center text-center">
				<UpgradeToProImage classNames="my-8" />
				<Title titleType="h3" classNames="mb-2">
					Upgrade to Pro
				</Title>
				<p>
					Enjoy the freedom to transform any book
					<br /> into the level that’s right for you.
				</p>
			</div>
		</ModalWrap>
	)
}

export default UpgradeToProModal
