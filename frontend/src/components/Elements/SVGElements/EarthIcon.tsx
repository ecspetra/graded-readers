import { useId } from 'react'
import type { IconProps } from './types'

interface EarthIconProps extends IconProps {
	gradientColor?: string
}

const EarthIcon = ({
	color = 'currentColor',
	gradientColor = '',
	classNames = '',
}: EarthIconProps) => {
	const id = useId().replace(/:/g, '')
	const useGradient = Boolean(gradientColor)

	const fill = (gradientId: string) => (useGradient ? `url(#${gradientId}_${id})` : color)

	return (
		<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none" className={classNames}>
			{useGradient && (
				<defs>
					<linearGradient
						id={`g0_${id}`}
						x1="0"
						y1="0"
						x2="1"
						y2="1"
						gradientUnits="objectBoundingBox"
					>
						<stop stopColor={gradientColor} />
						<stop offset="1" stopColor={gradientColor} stopOpacity="0" />
					</linearGradient>
					<linearGradient
						id={`g1_${id}`}
						x1="0"
						y1="0"
						x2="1"
						y2="1"
						gradientUnits="objectBoundingBox"
					>
						<stop stopColor={gradientColor} />
						<stop offset="1" stopColor={gradientColor} stopOpacity="0" />
					</linearGradient>
					<linearGradient
						id={`g2_${id}`}
						x1="0"
						y1="0"
						x2="1"
						y2="1"
						gradientUnits="objectBoundingBox"
					>
						<stop stopColor={gradientColor} />
						<stop offset="1" stopColor={gradientColor} stopOpacity="0" />
					</linearGradient>
				</defs>
			)}

			<circle cx={12} cy={10} r={7} fill={fill('g0')} opacity={0.5} />
			<path
				fill={fill('g1')}
				d="M9.602 8.213C9.471 6.754 8.346 5.395 7.8 4.897l-.302-.258A6.972 6.972 0 0 1 12 3c1.55 0 2.98.503 4.14 1.356.164.497-.148 1.536-.475 2.033-.12.18-.388.404-.683.616-.666.478-1.505.715-1.932 1.595a.99.99 0 0 0-.058.711c.042.154.069.321.07.485 0 .528-.534.91-1.062.904-1.375-.015-2.275-1.123-2.398-2.487ZM13.006 14.393c.691-1.303 2.997-1.303 2.997-1.303 2.402-.025 2.727-1.484 2.944-2.22a7.004 7.004 0 0 1-5.975 6.063c-.226-.475-.493-1.546.034-2.54Z"
			/>
			<path
				fill={fill('g2')}
				fillRule="evenodd"
				clipRule="evenodd"
				d="M18.003 1.5a.75.75 0 0 1 1.06-.059 11.037 11.037 0 0 1 3.687 8.246c0 5.751-4.389 10.478-10 11.013v.55H14a.75.75 0 0 1 0 1.5h-4a.75.75 0 0 1 0-1.5h1.25v-.509a11.037 11.037 0 0 1-7.809-3.678.75.75 0 1 1 1.118-1 9.537 9.537 0 0 0 7.128 3.187 9.563 9.563 0 0 0 9.563-9.563 9.537 9.537 0 0 0-3.188-7.128.75.75 0 0 1-.059-1.06Z"
			/>
		</svg>
	)
}

export default EarthIcon
