import type { IconProps } from './types'

const ConvertBookIcon = ({ color = 'currentColor', classNames = '' }: IconProps) => (
	<svg
		xmlns="http://www.w3.org/2000/svg"
		viewBox="0 0 130 88"
		className={classNames}
		fill="none"
		width="100%"
		height="100%"
		preserveAspectRatio="xMidYMid meet"
	>
		<path
			stroke={color}
			strokeLinejoin="round"
			strokeWidth={9}
			d="M63 17.768v64.5s-9-6.5-13-8.5c-3.578-1.788-30.5-1-30.5-1v-68s28-1.477 34.5 2.5c6.5 3.978 9 10.5 9 10.5Z"
		/>
		<path
			stroke={color}
			strokeLinecap="round"
			strokeLinejoin="round"
			strokeWidth={9}
			d="M85.5 5.769s-10-.334-15 3c-5 3.333-7.5 8-7.5 8v66s8.228-7.384 13.5-8.5c11.325-2.399 30-1 30-1v-11.5M105.995 4.769v39M125.5 24.264h-39"
		/>
	</svg>
)

export default ConvertBookIcon
