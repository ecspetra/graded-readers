import { cn } from '../../../lib/cn'
import ReadingProgressImage from '../SVGElements/ReadingProgressImage'
import ProgressBar from './ProgressBar'

export type CustomProgressVariant =
	'conversionInForm' | 'conversionInCard' | 'readingInCard' | 'bar' | 'readingOnBookPage'

interface CustomProgressProps {
	percent: number
	variant: CustomProgressVariant
	isAnimated?: boolean
	className?: string
}

const getProgressLabel = (percent: number) => {
	if (percent >= 100) return 'Finished!'
	if (percent >= 90) return 'Almost finished!'
	if (percent >= 75) return 'Great progress!'
	if (percent >= 50) return 'Halfway there!'
	return 'Keep reading!'
}

const CustomProgress = ({
	percent: rawPercent,
	variant,
	isAnimated = false,
	className,
}: CustomProgressProps) => {
	const percent = Math.round(rawPercent)
	const bar = <ProgressBar percent={percent} isAnimated={isAnimated} />

	switch (variant) {
		case 'conversionInForm':
			return (
				<span className={cn('block w-full', className)}>
					<span className="flex justify-between items-center mb-2">
						<span className="font-semibold text-ink-muted">Conversion Progress</span>
						<span className="font-extrabold text-accent text-lg tabular-nums">{percent}%</span>
					</span>
					{bar}
				</span>
			)

		case 'conversionInCard':
		case 'readingInCard':
			return (
				<span className={cn('block', className)}>
					<span className="flex justify-between items-center gap-4 mb-2 w-full text-xs">
						<span className="font-semibold text-ink-muted">
							{variant === 'conversionInCard' ? 'Conversion progress' : 'Progress'}
						</span>
						<span className="font-bold tabular-nums">
							{percent}%{variant === 'readingInCard' && ' completed'}
						</span>
					</span>
					{bar}
				</span>
			)

		case 'bar':
			return <span className={cn('block', className)}>{bar}</span>

		case 'readingOnBookPage':
			return (
				<span className={cn('block bg-card mb-6 p-4 border border-line rounded-2xl', className)}>
					<span className="flex sm:flex-row flex-col justify-between items-center gap-4 w-full">
						<ReadingProgressImage />
						<span className="w-full text-center sm:text-left">
							{percent === 0 ? (
								<>
									<span className="block font-bold text-lg">No progress yet</span>
									<span className="font-semibold text-accent">
										Your progress will show up here once you start reading
									</span>
								</>
							) : (
								<>
									<span className="flex flex-wrap justify-between items-center gap-x-4 gap-y-1 mb-2 w-full">
										<span className="font-bold text-lg">{getProgressLabel(percent)}</span>
										<span className="font-extrabold text-accent tabular-nums">
											{percent}% completed
										</span>
									</span>
									{bar}
								</>
							)}
						</span>
					</span>
				</span>
			)
	}
}

export default CustomProgress
