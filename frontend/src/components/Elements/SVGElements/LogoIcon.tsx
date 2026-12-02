import { cn } from '../../../lib/cn'
import logoIconLight from '../../../assets/logo-icon-light.svg'

interface LogoIconProps {
	className?: string
}

const LogoIcon = ({ className = '' }: LogoIconProps) => {
	return (
		<span className="relative">
			<span className="top-1/2 left-1/2 z-0 absolute bg-accent/20 blur-md w-full h-full -translate-x-1/2 -translate-y-1/2" />
			<img src={logoIconLight} alt="Graded Readers" className={cn('relative z-10', className)} />
		</span>
	)
}

export default LogoIcon
