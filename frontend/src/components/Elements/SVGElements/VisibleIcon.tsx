import type { IconProps } from './types'

interface VisibleIconProps extends IconProps {
	onClick?: () => void
}

const VisibleIcon = ({ color = 'currentColor', classNames = '', onClick }: VisibleIconProps) => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		width={800}
		height={800}
		fill="none"
		viewBox="0 0 24 24"
		className={classNames}
		onClick={onClick}
	>
		<path
			stroke={color}
			strokeLinecap="round"
			strokeLinejoin="round"
			strokeWidth={2}
			d="M1 12s4-8 11-8 11 8 11 8M1 12s4 8 11 8 11-8 11-8"
		/>
		<circle
			cx={12}
			cy={12}
			r={3}
			stroke={color}
			strokeLinecap="round"
			strokeLinejoin="round"
			strokeWidth={2}
		/>
	</svg>
)
export default VisibleIcon
