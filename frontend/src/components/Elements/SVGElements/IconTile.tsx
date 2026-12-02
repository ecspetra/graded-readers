import { cloneElement } from 'react'
import type { ReactElement } from 'react'
import { cn } from '../../../lib/cn'
import type { IconProps } from './types'

type IconTileVariant = 'raised' | 'subtle' | 'tinted'

interface IconTileProps {
	icon: ReactElement<IconProps>
	iconColor?: string
	size?: 'small' | 'medium' | 'large'
	variant?: IconTileVariant
	className?: string
}

const VARIANT_CLASS_NAMES: Record<IconTileVariant, string> = {
	raised: 'bg-raised',
	subtle: 'bg-subtle',
	tinted: 'bg-accent/10',
}

const SIZE_CLASS_NAMES = {
	small: { tile: 'size-9', icon: 'size-7' },
	medium: { tile: 'size-12 shadow-card', icon: 'size-8' },
	large: { tile: 'size-16', icon: 'size-12' },
} as const

const IconTile = ({
	icon,
	iconColor = 'var(--accent)',
	size = 'medium',
	variant = 'raised',
	className,
}: IconTileProps) => (
	<span
		className={cn(
			'flex flex-none justify-center items-center rounded-xl',
			SIZE_CLASS_NAMES[size].tile,
			VARIANT_CLASS_NAMES[variant],
			className,
		)}
	>
		{cloneElement(icon, { color: iconColor, className: SIZE_CLASS_NAMES[size].icon })}
	</span>
)

export default IconTile
