import type { IconProps } from './types'

const MinusIcon = ({ color = 'currentColor', classNames = '' }: IconProps) => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		width={800}
		height={800}
		viewBox="0 0 24 24"
		className={classNames}
	>
		<path fill={color} d="M2 12a1 1 0 0 1 1-1h18a1 1 0 1 1 0 2H3a1 1 0 0 1-1-1Z" />
	</svg>
)
export default MinusIcon
