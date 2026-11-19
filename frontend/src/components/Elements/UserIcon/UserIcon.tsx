import type { HTMLAttributes, Ref } from 'react'
import ProfileImage from '../SVGElements/ProfileImage'

interface UserIconProps extends HTMLAttributes<HTMLSpanElement> {
	ref?: Ref<HTMLSpanElement>
	size?: 'small' | 'large'
	classNames?: string
}

const UserIcon = ({ ref, size = 'small', classNames = '', ...rest }: UserIconProps) => (
	<span
		ref={ref}
		tabIndex={0}
		className={`${size === 'small' ? 'size-10' : 'size-28'} block relative rounded-full box-content ${classNames}`}
		{...rest}
	>
		<ProfileImage classNames="w-full h-full" />
	</span>
)

export default UserIcon
