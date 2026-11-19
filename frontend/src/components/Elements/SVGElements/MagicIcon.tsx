import { useId } from 'react'
import type { IconProps } from './types'

interface MagicIconProps extends IconProps {
	isFilled?: boolean
	useGradient?: boolean
	gradientColorOne?: string
	gradientColorTwo?: string
	gradientColorThree?: string
}

const MagicIcon = ({
	color = 'currentColor',
	isFilled = false,
	useGradient = false,
	gradientColorOne = 'var(--palette-light-blue)',
	gradientColorTwo = 'var(--accent)',
	gradientColorThree = 'var(--palette-sunset-glow)',
	classNames = '',
}: MagicIconProps) => {
	const id = useId()
	const gradientId = `magicGradient-${id}`

	const iconColor = useGradient ? `url(#${gradientId})` : color

	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			width={24}
			height={24}
			fill="none"
			stroke={iconColor}
			strokeLinecap="round"
			strokeLinejoin="round"
			strokeWidth={1.7}
			viewBox="0 0 24 24"
			className={classNames}
		>
			{useGradient && (
				<defs>
					<linearGradient
						id={gradientId}
						x1="0"
						y1="24"
						x2="24"
						y2="0"
						gradientUnits="userSpaceOnUse"
					>
						<stop offset="0%" stopColor={gradientColorOne} />
						<stop offset="20%" stopColor={gradientColorTwo} />
						<stop offset="100%" stopColor={gradientColorThree} />
					</linearGradient>
				</defs>
			)}

			<path
				fill={isFilled ? iconColor : 'none'}
				d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0zM20 3v4M22 5h-4M4 17v2M5 18H3"
			/>
		</svg>
	)
}

export default MagicIcon
