import upgradeToProImageLight from '../../../assets/upgrade-to-pro-image-light.svg'

const UpgradeToProImage = ({ classNames = '' }) => {

	return (
		<img
			src={upgradeToProImageLight}
			alt="upgrade-to-pro-image"
			width={160}
			className={classNames}
		/>
	)
}

export default UpgradeToProImage
