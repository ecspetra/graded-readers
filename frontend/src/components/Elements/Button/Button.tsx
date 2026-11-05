import React, {
	forwardRef,
	type ButtonHTMLAttributes,
	type ReactElement,
	type ReactNode,
} from 'react'
import GoogleAuthIcon from '../SVGElements/GoogleAuthIcon'
import Loader from '../SVGElements/Loader'
import './Button.css'

type ButtonVariant =
	'primary' | 'soft' | 'default' | 'neutral' | 'transparent' | 'text' | 'googleAuth'

type ButtonSize = 'regular' | 'small'

interface ButtonProps extends Omit<
	ButtonHTMLAttributes<HTMLButtonElement>,
	'type' | 'onClick' | 'disabled'
> {
	children?: ReactNode
	onClick?: (event: React.MouseEvent<HTMLButtonElement>) => void
	buttonType: ButtonVariant
	buttonSize?: ButtonSize
	buttonIcon?: ReactNode
	classNames?: string
	htmlType?: 'submit' | 'reset' | 'button'
	isButtonActivated?: boolean
	isLoading?: boolean
	isDisabled?: boolean
}

const FOCUS_RING_CLASS_NAMES =
	'outline-none focus-visible:ring-3 focus-visible:ring-offset-2 focus-visible:ring-accent/50'

const getSizingClassNames = (buttonSize: ButtonSize, hasText: boolean) => {
	const size =
		buttonSize === 'regular'
			? hasText
				? 'h-[48px]'
				: 'size-[48px]'
			: hasText
				? 'h-[38px]'
				: 'size-[38px]'
	const padding = buttonSize === 'regular' ? (hasText ? 'px-6' : 'p-0') : hasText ? 'px-3' : 'p-0'
	const fontSize = buttonSize === 'regular' ? 'text-[16px]' : 'text-[14px]'

	return `${size} ${fontSize} ${padding}`
}

const isElementWithClassNames = (node: ReactNode): node is ReactElement<{ classNames?: string }> =>
	React.isValidElement<{ classNames?: string }>(node)

const Button = forwardRef<HTMLButtonElement, ButtonProps>((props, ref) => {
	const {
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
	} = props

	const hasText = !!children

	const isColoredIconButton = isButtonActivated !== undefined

	const sizingClassNames = getSizingClassNames(buttonSize, hasText)

	const renderButtonIcon = () => {
		if (!buttonIcon) return null

		if (isElementWithClassNames(buttonIcon)) {
			const existingClassNames = buttonIcon.props.classNames ?? ''

			return React.cloneElement(buttonIcon, {
				classNames: `size-5 flex-none ${existingClassNames}`,
			})
		}

		return buttonIcon
	}

	const renderLoadingContent = () => {
		if (isLoading) {
			if (buttonType === 'primary') {
				return (
					<Loader
						loaderStartColor="color-mix(in oklab, var(--surface-card) 10%, transparent)"
						loaderFinishColor="var(--surface-card)"
						isSmallLoader
					/>
				)
			}

			return <Loader isSmallLoader />
		}

		if (buttonType === 'googleAuth') return <GoogleAuthIcon classNames="size-6" />

		return renderButtonIcon()
	}

	let buttonClassNames: string

	switch (buttonType) {
		case 'primary':
			buttonClassNames = `${sizingClassNames} hover:bg-solid custom-button custom-button--primary relative flex justify-center items-center gap-2 font-semibold text-on-solid leading-none rounded-full bg-solid border border-transparent ${FOCUS_RING_CLASS_NAMES} after:absolute after:top-1/2 after:left-1/2 after:-translate-x-1/2 after:-translate-y-1/2 after:-z-10 after:bg-[radial-gradient(circle_at_30%_160%,_color-mix(in_oklab,var(--palette-light-blue)_20%,transparent)_0%,_transparent_40%),radial-gradient(circle_at_45%_160%,_color-mix(in_oklab,var(--palette-royal-lilac)_70%,transparent)_0%,_transparent_40%),radial-gradient(circle_at_55%_160%,_color-mix(in_oklab,var(--palette-sunset-glow)_30%,transparent)_0%,_transparent_40%),radial-gradient(circle_at_70%_160%,_color-mix(in_oklab,var(--palette-blush-pink)_30%,transparent)_0%,_transparent_40%),radial-gradient(ellipse_at_50%_100%,_color-mix(in_oklab,var(--palette-royal-lilac)_30%,transparent)_0%,_transparent_100%)] after:opacity-0 after:w-full after:h-full after:rounded-full after:transition-all after:duration-300 hover:after:opacity-100 hover:shadow-[0_4px_10px_0_color-mix(in_oklab,var(--palette-blush-pink)_20%,transparent)] disabled:opacity-40 disabled:pointer-events-none disabled:shadow-none disabled:after:opacity-0 ${classNames}`
			break
		// Заметное действие под карточкой: заливка в покое, на наведении — тёмная, как primary
		case 'soft':
			buttonClassNames = `${sizingClassNames} bg-raised text-ink hover:bg-solid hover:text-on-solid custom-button custom-button--soft flex justify-center items-center gap-2 font-semibold leading-none rounded-full border border-transparent active:brightness-90 ${FOCUS_RING_CLASS_NAMES} disabled:opacity-40 disabled:pointer-events-none ${classNames}`
			break
		case 'default': {
			const activationClassNames = isButtonActivated
					? 'bg-hover border-transparent hover:bg-transparent hover:border-line-strong'
					: 'bg-line-strong hover:bg-hover hover:border-transparent border-transparent text-ink'

			buttonClassNames = `${sizingClassNames} ${isColoredIconButton ? 'custom-button--default-colored-icon' : ''} ${activationClassNames} custom-button custom-button--default flex justify-center items-center gap-2 font-semibold leading-none rounded-full border active:brightness-90 ${FOCUS_RING_CLASS_NAMES} disabled:bg-line-strong disabled:border-transparent disabled:text-ink-muted disabled:pointer-events-none ${classNames}`
			break
		}
		case 'neutral':
			buttonClassNames = `${sizingClassNames} bg-raised text-ink hover:bg-hover custom-button custom-button--neutral card-shadow flex justify-center items-center gap-2 font-semibold leading-none rounded-full border border-transparent hover:shadow-none active:brightness-90 ${FOCUS_RING_CLASS_NAMES} disabled:opacity-40 disabled:pointer-events-none disabled:shadow-none ${classNames}`
			break
		case 'transparent':
			buttonClassNames = `${sizingClassNames} hover:bg-hover custom-button custom-button--transparent flex justify-center items-center gap-2 font-semibold leading-none rounded-full border border-transparent active:brightness-90 ${FOCUS_RING_CLASS_NAMES} disabled:opacity-40 disabled:pointer-events-none ${classNames}`
			break
		case 'text':
			buttonClassNames = `custom-button custom-button--link gap-1 p-0 h-auto border-0 text-[length:inherit] flex justify-center items-center gap-2 font-semibold text-accent rounded-full hover:text-ink hover:underline ${FOCUS_RING_CLASS_NAMES} disabled:opacity-40 disabled:pointer-events-none disabled:hover:no-underline ${classNames}`
			break
		case 'googleAuth':
			buttonClassNames = `${sizingClassNames} custom-button custom-button--google-auth flex justify-center items-center gap-2 w-full font-semibold leading-none rounded-full bg-transparent border border-line-strong text-ink-muted ${FOCUS_RING_CLASS_NAMES} disabled:opacity-40 disabled:pointer-events-none ${classNames}`
			break
		default:
			return null
	}

	const buttonElement = (
		<button
			ref={ref}
			disabled={isLoading || isDisabled}
			type={htmlType}
			className={buttonClassNames}
			onClick={onClick}
			{...rest}
		>
			{renderLoadingContent()}
			{children}
		</button>
	)

	return buttonElement
})

Button.displayName = 'Button'

export default Button
