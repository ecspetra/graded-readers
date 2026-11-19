import { getLevelLabel } from '../../config/languageLevelFilters'
import { getLanguageName } from '../../handlers/languageHandlers'
import { useBookConversionProgress } from '../../hooks/useBookConversionProgress'
import { type ApiBookDetail } from '../../types/book'
import CustomProgress from '../Elements/CustomProgress/CustomProgress'
import LanguageIcon from '../Elements/SVGElements/LanguageIcon'
import LevelIcon from '../Elements/SVGElements/LevelIcon'
import ProcessingImage from '../Elements/SVGElements/ProcessingImage'

type ProcessingBookFormProps = {
	bookId: string
	gradedVersionId: string
	onNext: (book: ApiBookDetail) => void
}

const PROCESSING_INFO_ICON_TYPES = {
	language: LanguageIcon,
	level: LevelIcon,
} as const

type ProcessingInfoField = {
	label: string
	value: string
	iconType: 'language' | 'level'
}

const ProcessingBookForm: React.FC<ProcessingBookFormProps> = ({
	bookId,
	gradedVersionId,
	onNext = () => {},
}) => {
	const { gradedVersion, displayedProgress } = useBookConversionProgress(bookId, gradedVersionId, {
		onDone: onNext,
	})

	const PROCESSING_INFO: ProcessingInfoField[] = [
		{
			label: 'Target Language',
			value: gradedVersion
				? getLanguageName(gradedVersion.language, [gradedVersion.language])
				: '—',
			iconType: 'language',
		},
		{
			label: 'Target Level',
			value: getLevelLabel(gradedVersion?.level),
			iconType: 'level',
		},
	]

	return (
		<div className="bg-card shadow-panel p-6 sm:p-12 card-border rounded-3xl w-full max-w-2xl">
			<ProcessingImage />
			<CustomProgress
				progress={displayedProgress}
				variant="bookConversionProgressInForm"
				classNames="mb-6"
			/>
			<div className="flex justify-between items-start gap-4 bg-subtle/50 mb-6 p-4 sm:p-6 border border-line rounded-xl w-full">
				{PROCESSING_INFO.map((item) => {
					const Icon = PROCESSING_INFO_ICON_TYPES[item.iconType]

					return (
						<div className="w-1/2" key={item.label}>
							<span className="block flex justify-start items-start gap-2 mb-1 font-bold text-ink-muted text-sm">
								{Icon && <Icon classNames="size-5" />}
								{item.label}
							</span>
							<span className="block font-bold">{item.value}</span>
						</div>
					)
				})}
			</div>
			<p className="font-medium text-ink-muted text-sm text-center">
				You can leave this page: the new version will appear on the book page and in My Books when
				it’s ready.
			</p>
		</div>
	)
}

export default ProcessingBookForm
