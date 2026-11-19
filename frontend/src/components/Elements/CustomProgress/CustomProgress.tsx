import ReadingProgressImage from '../SVGElements/ReadingProgressImage'
import { getProgressLabel } from './CustomProgress.utils'

export type CustomProgressVariant =
	| 'bookConversionProgressInForm'
	| 'bookConversionProgressInCard'
	| 'readingProgressInBookCard'
	| 'readingProgressInHeader'
	| 'readingProgressOnBookPage'

interface CustomProgressProps {
	progress: number
	classNames?: string
	isStaticStyle?: boolean
	variant?: CustomProgressVariant
}

const CustomProgress: React.FC<CustomProgressProps> = ({
	progress = 0,
	classNames = '',
	isStaticStyle = false,
	variant = 'bookConversionPageForm',
}) => {

	const isPrecomputedPercent =
		variant === 'bookConversionProgressInForm' || variant === 'bookConversionProgressInCard'
	const progressPercent = isPrecomputedPercent ? Math.round(progress) : Math.round(progress * 100)

	const progressBarBackgroundClassNames = `bg-line-strong w-full block relative h-1 rounded-[4px]`
	const progressBarFilledPartClassNames = `${isStaticStyle ? 'to-accent' : 'via-blush-pink to-accent animate-progress'} absolute left-0 top-0 h-full rounded-[4px] transition-all duration-300 bg-gradient-to-r from-accent shadow-[0_6px_20px_color-mix(in_oklab,var(--accent)_30%,transparent)]`

	const progressBar = (
		<span className={progressBarBackgroundClassNames}>
			<span className={progressBarFilledPartClassNames} style={{ width: `${progressPercent}%` }} />
		</span>
	)

	switch (variant) {
		case 'bookConversionProgressInForm':
			return (
				<span className={`w-full block ${classNames}`}>
					<span className="flex justify-between items-center mb-2">
						<span className="font-semibold text-ink-muted">Conversion Progress</span>
						<span className="font-extrabold text-accent text-lg">{progressPercent}%</span>
					</span>
					{progressBar}
				</span>
			)

		case 'bookConversionProgressInCard':
			return (
				<span className={`block ${classNames}`}>
					<span className="flex justify-between items-center gap-4 mb-2 w-full text-xs">
						<span className="block font-semibold text-ink-muted">
							Conversion progress
						</span>
						<span className="block font-bold">{progressPercent}%</span>
					</span>
					{progressBar}
				</span>
			)

		case 'readingProgressInBookCard':
			return (
				<span className={`block ${classNames}`}>
					<span className="flex justify-between items-center gap-4 mb-2 w-full text-xs">
						<span className="block font-semibold text-ink-muted">Progress</span>
						<span className="block font-bold">{progressPercent}% completed</span>
					</span>
					{progressBar}
				</span>
			)

		case 'readingProgressInHeader':
			return <span className={classNames}>{progressBar}</span>

		case 'readingProgressOnBookPage':
			return (
				<span
					className={`block rounded-2xl bg-card border border-line p-4 mb-6 ${classNames}`}
				>
					<span className="flex-col sm:flex-row flex justify-between items-center gap-4 w-full">
						<ReadingProgressImage />
						{progress === 0 ? (
							<span className="w-full">
								<span className="block font-bold text-lg leading-normal">No progress yet</span>
								<span className="font-semibold text-accent">
									Your progress will show up here once you start reading
								</span>
							</span>
						) : (
							<span className="w-full">
								<span className="flex justify-between items-center gap-4 mb-2 w-full">
									<span className="font-bold text-lg leading-normal">
										{getProgressLabel(progressPercent)}
									</span>
									<span className="font-extrabold text-accent">
										{progressPercent}% completed
									</span>
								</span>
								{progressBar}
								<span className="flex justify-between items-center gap-4 mt-3 w-full text-xs">
									<span className="block font-semibold text-ink-muted">
										Page 124 of 376
									</span>
								</span>
							</span>
						)}
					</span>
				</span>
			)

		default:
			return null
	}
}

export default CustomProgress
