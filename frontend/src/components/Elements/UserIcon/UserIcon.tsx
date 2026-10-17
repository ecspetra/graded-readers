import { forwardRef } from 'react'
import ProfileImage from '../SVGElements/ProfileImage'

interface UserIconProps {
	size?: 'small' | 'large'
	classNames?: string
}

const UserIcon = forwardRef<HTMLDivElement, UserIconProps>((props, ref) => {
	const { size = 'small', classNames = '', ...rest } = props

	const userIconSize = size === 'small' ? 'size-10' : 'size-28'

	return (
		<span
			ref={ref}
			tabIndex={0}
			className={`${userIconSize} block relative rounded-full box-content ${classNames}`}
			{...rest}
		>
			<ProfileImage classNames="w-full h-full" />
		</span>
	)
})

export default UserIcon
