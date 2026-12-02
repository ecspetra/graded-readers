import { useId } from 'react'
import { cn } from '../../../lib/cn'
import type { IconProps } from './types'

interface LoaderProps extends IconProps {
	text?: string
	isSmallLoader?: boolean
	textClassName?: string
	loaderStartColor?: string
	loaderMidColor?: string
	loaderFinishColor?: string
}

const Loader = ({
	text,
	isSmallLoader = false,
	className,
	textClassName,
	loaderStartColor = 'color-mix(in oklab, var(--palette-light-blue) 10%, transparent)',
	loaderMidColor = 'var(--accent)',
	loaderFinishColor = 'var(--palette-blush-pink)',
}: LoaderProps) => {
	const gradientId = useId()

	const size = isSmallLoader ? 22 : 36
	const radius = isSmallLoader ? 9 : 16
	const center = size / 2

	return (
		<div
			role="status"
			aria-live="polite"
			className={cn('flex flex-col items-center justify-center', className)}
		>
			<svg width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
				<defs>
					<linearGradient id={gradientId} x1="0%" x2="100%" y1="0%" y2="0%">
						<stop offset="0%" stopColor={loaderStartColor} />
						<stop offset="40%" stopColor={loaderMidColor} />
						<stop offset="100%" stopColor={loaderFinishColor} />
					</linearGradient>
				</defs>
				<circle
					cx={center}
					cy={center}
					r={radius}
					fill="none"
					stroke={`url(#${gradientId})`}
					strokeLinecap="round"
					strokeWidth={2}
				>
					<animateTransform
						attributeName="transform"
						dur="1s"
						from={`0 ${center} ${center}`}
						repeatCount="indefinite"
						to={`360 ${center} ${center}`}
						type="rotate"
					/>
				</circle>
			</svg>
			{text ? (
				<span className={cn(isSmallLoader ? 'ml-2' : 'mt-2', 'text-center', textClassName)}>
					{text}
				</span>
			) : (
				<span className="sr-only">Loading</span>
			)}
		</div>
	)
}

export default Loader
