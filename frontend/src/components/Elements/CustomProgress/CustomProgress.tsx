import { useThemeContext } from '../../../context/ThemeContext'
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
	const { isLightTheme } = useThemeContext()

	const isPrecomputedPercent =
		variant === 'bookConversionProgressInForm' || variant === 'bookConversionProgressInCard'
	const progressPercent = isPrecomputedPercent ? Math.round(progress) : Math.round(progress * 100)

	const progressBarBackgroundClassNames = `${isLightTheme ? 'bg-pale_gray' : 'bg-iron_gray'} w-full block relative h-1 rounded-[4px]`
	const progressBarFilledPartClassNames = `${isStaticStyle ? 'to-[rgb(var(--color-royal-lilac))]' : 'via-[rgb(var(--color-blush-pink))] to-[rgb(var(--color-royal-lilac))] animate-progress'} absolute left-0 top-0 h-full rounded-[4px] transition-all duration-300 bg-gradient-to-r from-[rgb(var(--color-royal-lilac))] shadow-[0_6px_20px_rgba(var(--color-royal-lilac),0.3)]`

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
						<span className="font-semibold text-text_secondary_color">Conversion Progress</span>
						<span className="font-extrabold text-royal_lilac text-lg">{progressPercent}%</span>
					</span>
					{progressBar}
				</span>
			)

		case 'bookConversionProgressInCard':
			return (
				<span className={`block ${classNames}`}>
					<span className="flex justify-between items-center gap-4 mb-2 w-full text-xs">
						<span className="block font-semibold text-text_secondary_color">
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
						<span className="block font-semibold text-text_secondary_color">Progress</span>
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
					className={`block rounded-2xl bg-white border border-mist_gray p-4 mb-6 ${classNames}`}
				>
					<span className="flex justify-between items-center gap-4 w-full">
						<ReadingProgressImage />
						{progress === 0 ? (
							<span className="w-full">
								<span className="block font-bold text-lg leading-normal">No progress yet</span>
								<span className="font-semibold text-royal_lilac">
									Your progress will show up here once you start reading
								</span>
							</span>
						) : (
							<span className="w-full">
								<span className="flex justify-between items-center gap-4 mb-2 w-full">
									<span className="font-bold text-lg leading-normal">
										{getProgressLabel(progressPercent)}
									</span>
									<span className="font-extrabold text-royal_lilac">
										{progressPercent}% completed
									</span>
								</span>
								{progressBar}
								<span className="flex justify-between items-center gap-4 mt-3 w-full text-xs">
									<span className="block font-semibold text-text_secondary_color">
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
