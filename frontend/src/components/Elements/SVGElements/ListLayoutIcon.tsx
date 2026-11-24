import type { IconProps } from './types'

const ListLayoutIcon = ({ color = 'currentColor', classNames = '' }: IconProps) => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		width={24}
		height={24}
		fill="none"
		viewBox="0 0 24 24"
		className={classNames}
	>
		<path
			stroke={color}
			strokeLinecap="round"
			strokeLinejoin="round"
			strokeWidth={2}
			d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01"
		/>
	</svg>
)

export default ListLayoutIcon
