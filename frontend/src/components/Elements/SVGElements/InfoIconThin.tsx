import type { IconProps } from './types'

const InfoIconThin = ({ color = 'currentColor', classNames = '' }: IconProps) => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		width={800}
		height={800}
		viewBox="0 0 24 24"
		className={classNames}
	>
		<path
			d="M12 1a11 11 0 1 0 11 11A11.013 11.013 0 0 0 12 1Zm0 20a9 9 0 1 1 9-9 9.011 9.011 0 0 1-9 9Zm1-13h-2V6h2Zm0 10h-2v-8h2Z"
			fill={color}
		/>
	</svg>
)
export default InfoIconThin
