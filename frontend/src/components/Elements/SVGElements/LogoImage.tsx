import logoImageDark from '../../../assets/logo-dark.svg'
import logoImageLight from '../../../assets/logo-light.svg'
import { useThemeContext } from '../../../context/ThemeContext'

const LogoImage = () => {
	const { isLightTheme } = useThemeContext()

	return (
		<span className="relative">
			<span className="top-1/2 left-[15px] z-0 absolute bg-[rgba(var(--color-royal-lilac),0.3)] blur-md size-8 -translate-x-1/2 -translate-y-1/2" />
			<img
				src={isLightTheme ? logoImageLight : logoImageDark}
				alt="GradedReaders"
				width={177}
				className="z-10 relative"
			/>
		</span>
	)
}

export default LogoImage
