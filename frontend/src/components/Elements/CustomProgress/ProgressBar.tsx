import { cn } from '../../../lib/cn'

interface ProgressBarProps {
	percent: number
	isAnimated?: boolean
	className?: string
	label?: string
}

const clampPercent = (value: number) => Math.min(100, Math.max(0, Math.round(value)))

const ProgressBar = ({ percent, isAnimated = false, className, label }: ProgressBarProps) => {
	const value = clampPercent(percent)

	return (
		<span
			role="progressbar"
			aria-valuemin={0}
			aria-valuemax={100}
			aria-valuenow={value}
			aria-label={label}
			className={cn('relative block bg-line-strong rounded-sm w-full h-1', className)}
		>
			<span
				className={cn(
					'top-0 left-0 absolute bg-gradient-to-r from-accent shadow-[0_6px_20px_color-mix(in_oklab,var(--accent)_30%,transparent)] rounded-sm h-full transition-[width] duration-300',
					isAnimated
						? 'via-blush-pink to-accent bg-[length:200%_100%] animate-progress'
						: 'to-accent',
				)}
				style={{ width: `${value}%` }}
			/>
		</span>
	)
}

export default ProgressBar
