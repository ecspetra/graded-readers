import type { IconProps } from './types'

const SuccessIcon = ({ color = 'currentColor', classNames = '' }: IconProps) => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		width={800}
		height={800}
		viewBox="0 0 512 512"
		className={classNames}
	>
		<path
			fill={color}
			fillRule="evenodd"
			d="M256 42.667C138.18 42.667 42.667 138.18 42.667 256S138.18 469.333 256 469.333 469.333 373.82 469.333 256 373.82 42.667 256 42.667Zm80.336 137.114 30.167 30.167-131.836 132.388-79.084-79.084 30.167-30.166 48.917 48.917L336.336 179.78Z"
		/>
	</svg>
)
export default SuccessIcon
