import { getLevelLabel } from '../../config/languageLevelFilters'
import { getLanguageName } from '../../handlers/languageHandlers'
import { useBookConversionProgress } from '../../hooks/useBookConversionProgress'
import type { ApiBookDetail } from '../../types/book'
import CustomProgress from '../Elements/CustomProgress/CustomProgress'
import DetailsList from '../Elements/DetailsList/DetailsList'
import FormMessage from '../Elements/FormMessage/FormMessage'
import LanguageIcon from '../Elements/SVGElements/LanguageIcon'
import LevelIcon from '../Elements/SVGElements/LevelIcon'
import ProcessingImage from '../Elements/SVGElements/ProcessingImage'

interface ProcessingBookFormProps {
	bookId: string
	gradedVersionId: string
	onNext: (book: ApiBookDetail) => void
}

const ProcessingBookForm = ({ bookId, gradedVersionId, onNext }: ProcessingBookFormProps) => {
	const { gradedVersion, displayedProgress, isFailed } = useBookConversionProgress(
		bookId,
		gradedVersionId,
		{ onDone: onNext },
	)

	return (
		<div className="bg-card shadow-panel p-4 sm:p-12 border border-line rounded-3xl w-full max-w-2xl">
			<ProcessingImage />
			{isFailed ? (
				<FormMessage
					type="error"
					className="mb-6"
					message="The conversion failed. Please try again later or choose another book."
				/>
			) : (
				<CustomProgress
					percent={displayedProgress}
					variant="conversionInForm"
					isAnimated
					className="mb-6"
				/>
			)}
			<DetailsList
				variant="columns"
				className="mb-6"
				items={[
					{
						label: 'Target Language',
						value: gradedVersion ? getLanguageName(gradedVersion.language) : '—',
						Icon: LanguageIcon,
					},
					{ label: 'Target Level', value: getLevelLabel(gradedVersion?.level), Icon: LevelIcon },
				]}
			/>
			<p className="font-medium text-ink-muted text-sm text-center">
				You can leave this page: the new version will appear on the book page and in My Books when
				it’s ready.
			</p>
		</div>
	)
}

export default ProcessingBookForm
