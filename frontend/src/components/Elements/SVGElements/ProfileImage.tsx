import profileImageLight from '../../../assets/profile-image-light.svg'
import { useThemeContext } from '../../../context/ThemeContext'

const ProfileImage = ({ classNames = '' }) => {
	const { isLightTheme } = useThemeContext()

	return (
		<img
			src={isLightTheme ? profileImageLight : profileImageLight}
			alt="profile-image"
			className={`size-28 ${classNames}`}
		/>
	)
}

export default ProfileImage
