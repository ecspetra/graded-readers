import { cn } from '../../../lib/cn'
import profileImageLight from '../../../assets/profile-image-light.svg'
import type { IconProps } from './types'

const ProfileImage = ({ className = '' }: IconProps) => {
	return <img src={profileImageLight} alt="" className={cn('size-28', className)} />
}

export default ProfileImage
