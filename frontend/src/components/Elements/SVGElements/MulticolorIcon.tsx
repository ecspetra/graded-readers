import { cloneElement } from 'react'
import type { JSX } from 'react'

interface MulticolorIconProps {
	backgroundColor?: string
	iconColor?: string
	icon: JSX.Element
	iconSize?: 'small' | 'large'
	classNames?: string
}

const MulticolorIcon = ({
	backgroundColor = 'bg-raised',
	iconColor = 'var(--accent)',
	icon,
	iconSize = 'small',
	classNames = '',
}: MulticolorIconProps) => {
	const blockSize = iconSize === 'small' ? 'size-12' : 'size-16'
	const svgSize = iconSize === 'small' ? 'size-8' : 'size-12'

	return (
		<span
			className={`${backgroundColor} ${blockSize} ${iconSize === 'small' && 'card-shadow'} flex flex-none justify-center items-center rounded-xl ${classNames}`}
		>
			{cloneElement(icon, {
				color: iconColor,
				classNames: svgSize,
			})}
		</span>
	)
}

export default MulticolorIcon
