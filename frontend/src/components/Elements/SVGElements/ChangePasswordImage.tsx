import changePasswordImageLight from '../../../assets/change-password-image-light.svg'

const ChangePasswordImage = ({ classNames = '' }) => {

	return (
		<img
			src={changePasswordImageLight}
			alt="change-password-image"
			className={`w-28 ${classNames}`}
		/>
	)
}

export default ChangePasswordImage
