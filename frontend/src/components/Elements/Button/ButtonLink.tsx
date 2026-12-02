import { Link, type LinkProps } from 'react-router-dom'
import { type ButtonSize, type ButtonVariant, getButtonClassName } from './buttonStyles'

interface ButtonLinkProps extends Omit<LinkProps, 'className'> {
	variant: ButtonVariant
	size?: ButtonSize
	className?: string
}

const ButtonLink = ({ variant, size, className, ...props }: ButtonLinkProps) => (
	<Link className={getButtonClassName({ variant, size, className })} {...props} />
)

export default ButtonLink
