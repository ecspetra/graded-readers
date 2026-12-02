import { cn } from '../../../lib/cn'
import changePasswordImageLight from '../../../assets/change-password-image-light.svg'
import type { IconProps } from './types'

const ChangePasswordImage = ({ className = '' }: IconProps) => {
	return (
		<img
			src={changePasswordImageLight}
			alt="change-password-image"
			className={cn('w-28', className)}
		/>
	)
}

export default ChangePasswordImage
