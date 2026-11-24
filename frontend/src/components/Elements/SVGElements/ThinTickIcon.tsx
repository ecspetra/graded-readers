import type { IconProps } from './types'

const ThinTickIcon = ({ color = 'currentColor', classNames = '' }: IconProps) => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		width={800}
		height={800}
		viewBox="0 0 48 48"
		className={classNames}
	>
		<path fill="none" d="M0 0h48v48H0z" />
		<path d="m18 33.172-12-12L3.172 24 18 38.828 44.828 12 42 9.172z" fill={color} />
	</svg>
)
export default ThinTickIcon
