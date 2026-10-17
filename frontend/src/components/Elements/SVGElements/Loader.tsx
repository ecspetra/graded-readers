import { useId } from 'react'

const Loader = ({
	text = '',
	isSmallLoader = false,
	classNames = '',
	textClassNames = '',
	loaderStartColor = 'rgba(var(--color-light-blue), .1)',
	loaderMidColor = 'rgba(var(--color-royal-lilac), 1)',
	loaderFinishColor = 'rgba(var(--color-blush-pink), 1)',
}) => {
	const gradientId = useId()

	const size = isSmallLoader ? 22 : 36
	const radius = isSmallLoader ? 9 : 16
	const center = isSmallLoader ? 11 : 18

	return (
		<div className={`flex flex-col items-center justify-center ${classNames}`}>
			<svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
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
			{text !== '' && (
				<span className={`${isSmallLoader ? 'ml-2' : 'mt-2'} ${textClassNames}`}>{text}</span>
			)}
		</div>
	)
}

export default Loader
