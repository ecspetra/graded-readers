import profileImageLight from '../../../assets/profile-image-light.svg'

const ProfileImage = ({ classNames = '' }) => {

	return (
		<img
			src={profileImageLight}
			alt="profile-image"
			className={`size-28 ${classNames}`}
		/>
	)
}

export default ProfileImage
