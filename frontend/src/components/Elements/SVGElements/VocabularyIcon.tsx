import type { IconProps } from './types'

const VocabularyIcon = ({ color = 'currentColor', classNames = '' }: IconProps) => {
	return (
		<svg
			xmlns="http://www.w3.org/2000/svg"
			className={classNames}
			width={512}
			height={512}
			viewBox="-1 -1 16 16"
		>
			<g fill="none" stroke={color} strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round">
				<path d="M6.546.857a.475.475 0 0 1 .581-.335l6.02 1.612a.475.475 0 0 1 .337.581l-2.31 8.618a.475.475 0 0 1-.582.335l-6.02-1.612a.475.475 0 0 1-.336-.581z" />
				<path d="M6.108 2.535.852 3.944a.475.475 0 0 0-.336.581l2.308 8.618a.475.475 0 0 0 .582.335l3.01-.806" />
			</g>
		</svg>
	)
}

export default VocabularyIcon
