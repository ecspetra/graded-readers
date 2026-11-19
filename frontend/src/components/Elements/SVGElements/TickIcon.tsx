import type { IconProps } from './types'

const TickIcon = ({ color = 'currentColor', classNames = '' }: IconProps) => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		width={512}
		height={512}
		viewBox="0 0 32 32"
		className={classNames}
	>
		<path
			fill={color}
			d="m2.38 14.73 2.828-2.83 7.75 7.748 12.92-12.915 2.83 2.828-15.75 15.748z"
		/>
	</svg>
)
export default TickIcon
