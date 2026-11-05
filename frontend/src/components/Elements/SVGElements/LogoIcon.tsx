import logoIconLight from '../../../assets/logo-icon-light.svg'

interface LogoIconProps {
	classNames?: string
}

const LogoIcon: React.FC<LogoIconProps> = ({ classNames = '' }) => {

	return (
		<span className="relative">
			<span className="top-1/2 left-1/2 z-0 absolute bg-accent/20 blur-md w-full h-full -translate-x-1/2 -translate-y-1/2" />
			<img
				src={logoIconLight}
				alt="GR"
				className={`${classNames} relative z-10`}
			/>
		</span>
	)
}

export default LogoIcon
