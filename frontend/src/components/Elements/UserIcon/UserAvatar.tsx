import type { ButtonHTMLAttributes, Ref } from 'react'
import { cn } from '../../../lib/cn'
import ProfileImage from '../SVGElements/ProfileImage'

type UserIconSize = 'small' | 'large'

interface UserIconProps {
	size?: UserIconSize
	className?: string
}

const SIZE_CLASS_NAMES: Record<UserIconSize, string> = {
	small: 'size-10',
	large: 'size-28',
}

export const UserAvatar = ({ size = 'small', className }: UserIconProps) => (
	<span className={cn('block relative rounded-full', SIZE_CLASS_NAMES[size], className)}>
		<ProfileImage className="size-full" />
	</span>
)

interface UserIconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	ref?: Ref<HTMLButtonElement>
}

export const UserIconButton = ({ ref, className, ...props }: UserIconButtonProps) => (
	<button
		ref={ref}
		type="button"
		aria-label="Account menu"
		className={cn('flex-none rounded-full transition-opacity hover:opacity-90', className)}
		{...props}
	>
		<UserAvatar />
	</button>
)
