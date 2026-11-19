import changePasswordImageLight from '../../../assets/change-password-image-light.svg'
import type { IconProps } from './types'

const ChangePasswordImage = ({ classNames = '' }: IconProps) => {
	return (
		<img
			src={changePasswordImageLight}
			alt="change-password-image"
			className={`w-28 ${classNames}`}
		/>
	)
}

export default ChangePasswordImage
