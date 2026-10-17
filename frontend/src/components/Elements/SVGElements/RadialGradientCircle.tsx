import type { FC } from 'react'

const RadialGradientCircle: FC<{ color: string; className?: string }> = ({ color, className }) => {
	return (
		<div
			className={`size-[50vw] max-w-[700px] max-h-[700px] min-w-[600px] min-h-[600px] rounded-full ${className}`}
			style={{
				background: `radial-gradient(circle, 
			rgb(${color}, 1) 0%, 
			rgb(${color}, .5) 30%, 
			rgb(${color}, .3) 40%, 
			rgb(${color}, .1) 55%, 
			rgb(${color}, .02) 65%, 
			transparent 70%)`,
			}}
		/>
	)
}

export default RadialGradientCircle
