import changePasswordImageDark from '../../../assets/change-password-image-dark.svg'
import changePasswordImageLight from '../../../assets/change-password-image-light.svg'
import { useThemeContext } from '../../../context/ThemeContext'

const ChangePasswordImage = ({ classNames = '' }) => {
	const { isLightTheme } = useThemeContext()

	return (
		<img
			src={isLightTheme ? changePasswordImageLight : changePasswordImageDark}
			alt="change-password-image"
			className={`w-28 ${classNames}`}
		/>
	)
}

export default ChangePasswordImage
