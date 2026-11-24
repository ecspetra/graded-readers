import upgradeToProImageLight from '../../../assets/upgrade-to-pro-image-light.svg'
import type { IconProps } from './types'

const UpgradeToProImage = ({ classNames = '' }: IconProps) => {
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
