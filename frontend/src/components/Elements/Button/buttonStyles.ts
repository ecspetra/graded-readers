import { cn } from '../../../lib/cn'

export type ButtonVariant = 'primary' | 'soft' | 'default' | 'neutral' | 'transparent' | 'text'

export type ButtonSize = 'regular' | 'small'

const BASE_CLASS_NAME =
	'isolate inline-flex justify-center items-center gap-2 font-semibold rounded-full transition duration-300 cursor-pointer disabled:pointer-events-none'

const PRIMARY_GLOW =
	'after:absolute after:inset-0 after:-z-10 after:rounded-full after:opacity-0 after:transition-opacity after:duration-300 hover:after:opacity-100 disabled:after:opacity-0 after:bg-[radial-gradient(circle_at_30%_160%,color-mix(in_oklab,var(--palette-light-blue)_20%,transparent)_0%,transparent_40%),radial-gradient(circle_at_45%_160%,color-mix(in_oklab,var(--palette-royal-lilac)_70%,transparent)_0%,transparent_40%),radial-gradient(circle_at_55%_160%,color-mix(in_oklab,var(--palette-sunset-glow)_30%,transparent)_0%,transparent_40%),radial-gradient(circle_at_70%_160%,color-mix(in_oklab,var(--palette-blush-pink)_30%,transparent)_0%,transparent_40%),radial-gradient(ellipse_at_50%_100%,color-mix(in_oklab,var(--palette-royal-lilac)_30%,transparent)_0%,transparent_100%)]'

const VARIANT_CLASS_NAMES: Record<ButtonVariant, string> = {
	primary: cn(
		'relative leading-none text-on-solid bg-solid border border-transparent hover:shadow-[0_4px_10px_0_color-mix(in_oklab,var(--palette-blush-pink)_20%,transparent)] disabled:opacity-40 disabled:shadow-none',
		PRIMARY_GLOW,
	),
	soft: 'leading-none bg-raised text-ink border border-transparent hover:bg-solid hover:text-on-solid active:brightness-90 disabled:opacity-40',
	default:
		'leading-none bg-line-strong text-ink border border-transparent hover:bg-hover active:brightness-90 disabled:text-ink-muted',
	neutral:
		'leading-none bg-raised text-ink border border-transparent shadow-card hover:bg-hover hover:shadow-none active:brightness-90 disabled:opacity-40 disabled:shadow-none',
	transparent:
		'leading-none border border-transparent hover:bg-hover active:brightness-90 disabled:opacity-40',
	text: 'p-0 h-auto border-0 text-[length:inherit] text-accent hover:text-ink hover:underline disabled:opacity-40',
}

const SIZE_CLASS_NAMES: Record<ButtonSize, { withText: string; iconOnly: string }> = {
	regular: { withText: 'h-12 px-6 text-base', iconOnly: 'size-12 p-0 text-base' },
	small: { withText: 'h-[38px] px-3 text-sm', iconOnly: 'size-[38px] p-0 text-sm' },
}

export const getButtonClassName = ({
	variant,
	size = 'regular',
	hasText = true,
	className,
}: {
	variant: ButtonVariant
	size?: ButtonSize
	hasText?: boolean
	className?: string
}) =>
	cn(
		BASE_CLASS_NAME,
		variant !== 'text' && SIZE_CLASS_NAMES[size][hasText ? 'withText' : 'iconOnly'],
		VARIANT_CLASS_NAMES[variant],
		className,
	)
