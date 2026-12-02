import { cloneElement, isValidElement } from 'react'
import type { ButtonHTMLAttributes, ReactElement, ReactNode, Ref } from 'react'
import { cn } from '../../../lib/cn'
import Loader from '../SVGElements/Loader'
import { type ButtonSize, type ButtonVariant, getButtonClassName } from './buttonStyles'

export type { ButtonSize, ButtonVariant } from './buttonStyles'

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
	ref?: Ref<HTMLButtonElement>
	variant: ButtonVariant
	size?: ButtonSize
	icon?: ReactNode
	isActive?: boolean
	isLoading?: boolean
}

const renderIcon = (icon: ReactNode) =>
	isValidElement<{ className?: string }>(icon)
		? cloneElement(icon as ReactElement<{ className?: string }>, {
				className: cn('size-5 flex-none', icon.props.className),
			})
		: icon

const Button = ({
	ref,
	children,
	variant,
	size = 'regular',
	icon,
	className,
	type = 'button',
	isActive,
	isLoading = false,
	disabled = false,
	...rest
}: ButtonProps) => {
	const hasText = children !== undefined && children !== null && children !== false
	const hasToggleIcon = variant === 'default' && isActive !== undefined

	return (
		<button
			ref={ref}
			type={type}
			disabled={isLoading || disabled}
			aria-busy={isLoading || undefined}
			className={getButtonClassName({
				variant,
				size,
				hasText,
				className: cn(hasToggleIcon && 'gradient-icon-toggle', className),
			})}
			{...rest}
		>
			{isLoading ? (
				<Loader
					isSmallLoader
					{...(variant === 'primary' && {
						loaderStartColor: 'color-mix(in oklab, var(--surface-card) 10%, transparent)',
						loaderFinishColor: 'var(--surface-card)',
					})}
				/>
			) : (
				renderIcon(icon)
			)}
			{children}
		</button>
	)
}

export default Button
