import React, { type JSX } from 'react'

interface MulticolorIconProps {
	backgroundColor?: string
	iconColor?: string
	icon: JSX.Element
	iconSize?: 'small' | 'large'
	classNames?: string
}

const MulticolorIcon: React.FC<MulticolorIconProps> = ({
	backgroundColor = 'bg-clear_white',
	iconColor = 'rgb(var(--color-royal-lilac))',
	icon,
	iconSize = 'small',
	classNames = '',
}) => {
	const blockSize = iconSize === 'small' ? 'size-12' : 'size-16'
	const svgSize = iconSize === 'small' ? 'size-8' : 'size-12'

	return (
		<span
			className={`${backgroundColor} ${blockSize} ${iconSize === 'small' && 'card-shadow'} flex flex-none justify-center items-center rounded-xl ${classNames}`}
		>
			{React.cloneElement(icon, {
				color: iconColor,
				classNames: svgSize,
			})}
		</span>
	)
}

export default MulticolorIcon
