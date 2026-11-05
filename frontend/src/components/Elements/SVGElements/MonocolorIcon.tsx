import React, { type JSX } from 'react'

interface MonocolorIconProps {
	backgroundColor?: string
	iconColor?: string
	icon: JSX.Element
	iconSize?: 'small' | 'large'
	classNames?: string
}

const MonocolorIcon: React.FC<MonocolorIconProps> = ({
	backgroundColor = 'bg-accent/10',
	iconColor = 'var(--accent)',
	icon,
	iconSize = 'small',
	classNames = '',
}) => {
	const blockSize = iconSize === 'small' ? 'size-9' : 'size-16'
	const svgSize = iconSize === 'small' ? 'size-7' : 'size-12'

	return (
		<span
			className={`${backgroundColor} ${blockSize} flex flex-none justify-center items-center rounded-xl ${classNames}`}
		>
			{React.cloneElement(icon, {
				color: iconColor,
				classNames: svgSize,
			})}
		</span>
	)
}

export default MonocolorIcon
