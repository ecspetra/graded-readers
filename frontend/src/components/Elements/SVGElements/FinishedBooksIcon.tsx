import { cn } from '../../../lib/cn'
import { useId } from 'react'
import type { CSSProperties } from 'react'
import type { IconProps } from './types'

interface FinishedBooksIconProps extends IconProps {
	isFilledIcon?: boolean
}

const FinishedBooksIcon = ({ className = '', isFilledIcon = false }: FinishedBooksIconProps) => {
	const gradientId = useId()

	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width={24}
			height={24}
			viewBox="0 0 24 24"
			style={{ '--gradient': `url(#${gradientId})` } as CSSProperties}
			className={cn('gradient-icon', isFilledIcon && 'gradient-icon--filled', className)}
		>
			<defs>
				<linearGradient id={gradientId} x1="0%" y1="100%" x2="100%" y2="0">
					<stop offset="0%" stopColor="var(--palette-light-blue)" />
					<stop offset="40%" stopColor="var(--accent)" />
					<stop offset="100%" stopColor="var(--palette-sunset-glow)" />
				</linearGradient>
			</defs>
			<path
				fill="none"
				stroke="currentColor"
				strokeWidth={2}
				strokeLinecap="round"
				strokeLinejoin="round"
				d="M5 3v18M5 4h16l-4 4 4 4H5"
				className="icon-outline"
			/>
			<path
				fill="none"
				stroke="currentColor"
				strokeWidth={2}
				strokeLinecap="round"
				strokeLinejoin="round"
				d="M5 3v18M5 4h16l-4 4 4 4H5"
				className="gradient"
			/>
		</svg>
	)
}

export default FinishedBooksIcon
