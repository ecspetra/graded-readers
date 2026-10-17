import verifyEmailImageDark from '../../../assets/verify-email-image-dark.svg'
import verifyEmailImageLight from '../../../assets/verify-email-image-light.svg'
import { useThemeContext } from '../../../context/ThemeContext'

const VerifyEmailImage = () => {
	const { isLightTheme } = useThemeContext()

	return (
		<img
			src={isLightTheme ? verifyEmailImageLight : verifyEmailImageDark}
			alt="verify-email-image"
			width={240}
		/>
	)
}

export default VerifyEmailImage
