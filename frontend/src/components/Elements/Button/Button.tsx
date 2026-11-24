import { cloneElement, isValidElement } from 'react'
import type { ButtonHTMLAttributes, MouseEvent, ReactElement, ReactNode, Ref } from 'react'
import Loader from '../SVGElements/Loader'
import './Button.css'

type ButtonVariant = 'primary' | 'soft' | 'default' | 'neutral' | 'transparent' | 'text'

type ButtonSize = 'regular' | 'small'

interface ButtonProps extends Omit<
	ButtonHTMLAttributes<HTMLButtonElement>,
	'type' | 'onClick' | 'disabled'
> {
	ref?: Ref<HTMLButtonElement>
	children?: ReactNode
	onClick?: (event: MouseEvent<HTMLButtonElement>) => void
	buttonType: ButtonVariant
	buttonSize?: ButtonSize
	buttonIcon?: ReactNode
	classNames?: string
	htmlType?: 'submit' | 'reset' | 'button'
	isButtonActivated?: boolean
	isLoading?: boolean
	isDisabled?: boolean
}

const BASE_CLASS_NAMES =
	'custom-button flex justify-center items-center gap-2 font-semibold rounded-full'

const VARIANT_CLASS_NAMES: Record<ButtonVariant, string> = {
	primary:
		'leading-none hover:bg-solid relative text-on-solid bg-solid border border-transparent after:absolute after:top-1/2 after:left-1/2 after:-translate-x-1/2 after:-translate-y-1/2 after:-z-10 after:bg-[radial-gradient(circle_at_30%_160%,_color-mix(in_oklab,var(--palette-light-blue)_20%,transparent)_0%,_transparent_40%),radial-gradient(circle_at_45%_160%,_color-mix(in_oklab,var(--palette-royal-lilac)_70%,transparent)_0%,_transparent_40%),radial-gradient(circle_at_55%_160%,_color-mix(in_oklab,var(--palette-sunset-glow)_30%,transparent)_0%,_transparent_40%),radial-gradient(circle_at_70%_160%,_color-mix(in_oklab,var(--palette-blush-pink)_30%,transparent)_0%,_transparent_40%),radial-gradient(ellipse_at_50%_100%,_color-mix(in_oklab,var(--palette-royal-lilac)_30%,transparent)_0%,_transparent_100%)] after:opacity-0 after:w-full after:h-full after:rounded-full after:transition-all after:duration-300 hover:after:opacity-100 hover:shadow-[0_4px_10px_0_color-mix(in_oklab,var(--palette-blush-pink)_20%,transparent)] disabled:opacity-40 disabled:pointer-events-none disabled:shadow-none disabled:after:opacity-0',
	soft: 'leading-none bg-raised text-ink hover:bg-solid hover:text-on-solid border border-transparent active:brightness-90 disabled:opacity-40 disabled:pointer-events-none',
	default:
		'leading-none bg-line-strong border-transparent hover:bg-hover hover:border-transparent text-ink border active:brightness-90 disabled:bg-line-strong disabled:border-transparent disabled:text-ink-muted disabled:pointer-events-none',
	neutral:
		'leading-none bg-raised text-ink hover:bg-hover card-shadow border border-transparent hover:shadow-none active:brightness-90 disabled:opacity-40 disabled:pointer-events-none disabled:shadow-none',
	transparent:
		'leading-none hover:bg-hover border border-transparent active:brightness-90 disabled:opacity-40 disabled:pointer-events-none',
	text: 'p-0 h-auto border-0 text-[length:inherit] text-accent hover:text-ink hover:underline disabled:opacity-40 disabled:pointer-events-none disabled:hover:no-underline',
}

const getSizingClassNames = (buttonSize: ButtonSize, hasText: boolean) => {
	if (buttonSize === 'regular') {
		return hasText ? 'h-[48px] px-6 text-[16px]' : 'size-[48px] p-0 text-[16px]'
	}
	return hasText ? 'h-[38px] px-3 text-[14px]' : 'size-[38px] p-0 text-[14px]'
}

const isElementWithClassNames = (node: ReactNode): node is ReactElement<{ classNames?: string }> =>
	isValidElement<{ classNames?: string }>(node)

const renderIcon = (icon: ReactNode) =>
	isElementWithClassNames(icon)
		? cloneElement(icon, { classNames: `size-5 flex-none ${icon.props.classNames ?? ''}` })
		: icon

const Button = ({
	ref,
	children,
	onClick,
	buttonType,
	buttonSize = 'regular',
	buttonIcon,
	classNames = '',
	htmlType = 'button',
	isButtonActivated,
	isLoading = false,
	isDisabled = false,
	...rest
}: ButtonProps) => {
	const sizingClassNames =
		buttonType === 'text' ? '' : getSizingClassNames(buttonSize, Boolean(children))
	const coloredIconClassNames =
		buttonType === 'default' && isButtonActivated !== undefined
			? 'custom-button--default-colored-icon'
			: ''

	const loader =
		buttonType === 'primary' ? (
			<Loader
				loaderStartColor="color-mix(in oklab, var(--surface-card) 10%, transparent)"
				loaderFinishColor="var(--surface-card)"
				isSmallLoader
			/>
		) : (
			<Loader isSmallLoader />
		)

	return (
		<button
			ref={ref}
			disabled={isLoading || isDisabled}
			type={htmlType}
			className={`${sizingClassNames} ${coloredIconClassNames} ${BASE_CLASS_NAMES} ${VARIANT_CLASS_NAMES[buttonType]} ${classNames}`}
			onClick={onClick}
			{...rest}
		>
			{isLoading ? loader : renderIcon(buttonIcon)}
			{children}
		</button>
	)
}

export default Button
