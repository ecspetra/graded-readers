import logoTextImageDark from '../../../assets/logo-text-dark.svg'
import logoTextImageLight from '../../../assets/logo-text-light.svg'
import { useThemeContext } from '../../../context/ThemeContext'

interface LogoTextImageProps {
	classNames?: string
}

const LogoTextImage: React.FC<LogoTextImageProps> = ({ classNames = '' }) => {
	const { isLightTheme } = useThemeContext()

	return (
		<img
			src={isLightTheme ? logoTextImageLight : logoTextImageDark}
			alt="GradedReaders"
			className={classNames}
		/>
	)
}

export default LogoTextImage
