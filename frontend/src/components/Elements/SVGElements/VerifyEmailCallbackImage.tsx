import verifyEmailCallbackImageDark from '../../../assets/verify-email-callback-image-dark.svg'
import verifyEmailCallbackImageLight from '../../../assets/verify-email-callback-image-light.svg'
import { useThemeContext } from '../../../context/ThemeContext'

const VerifyEmailCallbackImage = () => {
	const { isLightTheme } = useThemeContext()

	return (
		<img
			src={isLightTheme ? verifyEmailCallbackImageLight : verifyEmailCallbackImageDark}
			alt="verify-email-callback-image"
			width={200}
		/>
	)
}

export default VerifyEmailCallbackImage
