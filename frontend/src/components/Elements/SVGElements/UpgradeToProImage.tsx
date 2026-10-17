import upgradeToProImageDark from '../../../assets/upgrade-to-pro-image-dark.svg'
import upgradeToProImageLight from '../../../assets/upgrade-to-pro-image-light.svg'
import { useThemeContext } from '../../../context/ThemeContext'

const UpgradeToProImage = ({ classNames = '' }) => {
	const { isLightTheme } = useThemeContext()

	return (
		<img
			src={isLightTheme ? upgradeToProImageLight : upgradeToProImageDark}
			alt="upgrade-to-pro-image"
			width={160}
			className={classNames}
		/>
	)
}

export default UpgradeToProImage
