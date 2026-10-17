import logoIconDark from '../../../assets/logo-icon-dark.svg'
import logoIconLight from '../../../assets/logo-icon-light.svg'
import { useThemeContext } from '../../../context/ThemeContext'

interface LogoIconProps {
	classNames?: string
}

const LogoIcon: React.FC<LogoIconProps> = ({ classNames = '' }) => {
	const { isLightTheme } = useThemeContext()

	return (
		<span className="relative">
			<span className="top-1/2 left-1/2 z-0 absolute bg-[rgba(var(--color-royal-lilac),0.2)] blur-md w-full h-full -translate-x-1/2 -translate-y-1/2" />
			<img
				src={isLightTheme ? logoIconLight : logoIconDark}
				alt="GR"
				className={`${classNames} relative z-10`}
			/>
		</span>
	)
}

export default LogoIcon
