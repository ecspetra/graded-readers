import type { IconProps } from './types'

const DotsIcon = ({ color = 'currentColor', classNames = '' }: IconProps) => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		fill="none"
		width={800}
		height={800}
		viewBox="0 0 24 24"
		className={classNames}
	>
		<g fill={color}>
			<rect width={4} height={4} x={10} y={3} rx={2} />
			<rect width={4} height={4} x={10} y={10} rx={2} />
			<rect width={4} height={4} x={10} y={17} rx={2} />
		</g>
	</svg>
)
export default DotsIcon
