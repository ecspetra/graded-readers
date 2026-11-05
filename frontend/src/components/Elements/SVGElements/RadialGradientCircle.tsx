import type { FC } from 'react'

// color — любой CSS-цвет: '#e8b298', 'var(--accent)'
const RadialGradientCircle: FC<{ color: string; className?: string }> = ({ color, className }) => {
	return (
		<div
			className={`size-[50vw] max-w-[700px] max-h-[700px] min-w-[600px] min-h-[600px] rounded-full ${className}`}
			style={{
				background: `radial-gradient(circle,
			${color} 0%,
			color-mix(in oklab, ${color} 50%, transparent) 30%,
			color-mix(in oklab, ${color} 30%, transparent) 40%,
			color-mix(in oklab, ${color} 10%, transparent) 55%,
			color-mix(in oklab, ${color} 2%, transparent) 65%,
			transparent 70%)`,
			}}
		/>
	)
}

export default RadialGradientCircle
