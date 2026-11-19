import profileImageLight from '../../../assets/profile-image-light.svg'
import type { IconProps } from './types'

const ProfileImage = ({ classNames = '' }: IconProps) => {
	return <img src={profileImageLight} alt="profile-image" className={`size-28 ${classNames}`} />
}

export default ProfileImage
