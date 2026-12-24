import { useNavigate } from 'react-router-dom'
import { requireAuthAndVerifiedEmail } from '../../../../config/modalGuards'
import { ROUTE_PATHS } from '../../../../constants/routes'
import { useGuardedAction } from '../../../../hooks/useGuardedAction'
import { getSourcePosition } from '../../../../store/useReaderStore'
import { openInNewTab } from '../../../../utils/file'
import { toPercent } from '../../../../utils/number'
import Button from '../../../Elements/Button/Button'
import CustomProgress from '../../../Elements/CustomProgress/CustomProgress'
import InfoHint from '../../../Elements/InfoHint/InfoHint'
import LanguageSelect from '../../../Elements/LanguageSelect/LanguageSelect'
import SelectField from '../../../Elements/SelectField/SelectField'
import CurrentlyReadingIcon from '../../../Elements/SVGElements/CurrentlyReadingIcon'
import DownloadIcon from '../../../Elements/SVGElements/DownloadIcon'
import IconTile from '../../../Elements/SVGElements/IconTile'
import ReadingOptionsIcon from '../../../Elements/SVGElements/ReadingOptionsIcon'
import Title from '../../../Title/Title'
import { useBookPageContext } from '../../context/BookPageContext'
import { useBookProgress } from '../../hooks/useBookProgress'
import { useReadingOptions } from './useReadingOptions'

const ReadingOptionsCard = () => {
	const navigate = useNavigate()
	const book = useBookPageContext()
	const bookProgress = useBookProgress(book.id)
	const runGuarded = useGuardedAction()
	const {
		selectedLanguage,
		selectedLevel,
		setSelectedLevel,
		languages,
		levelOptions,
		handleLanguageChange,
		selectedOption,
		selectedSource,
		pendingVersionsCount,
	} = useReadingOptions(book, bookProgress.source)

	const isEstimatedLevel = !selectedOption.versionId && Boolean(book.level)
	const progress = Math.max(
		getSourcePosition(bookProgress, selectedSource).progress,
		book.sourceProgress[selectedSource] ?? 0,
	)

	return (
		<section className="mb-12 p-5 sm:p-6 w-full card card-glow">
			<div className="flex items-center gap-4 mb-6 sm:mb-8">
				<IconTile icon={<ReadingOptionsIcon />} />
				<div className="min-w-0">
					<Title titleType="h5" as="h2">
						Reading Options
					</Title>
					<p className="font-medium text-ink-muted text-sm">
						Read the original or one of the adapted versions
					</p>
				</div>
			</div>
			<div className="flex sm:flex-row flex-col gap-4 mb-6 pb-6 border-line border-b">
				<LanguageSelect
					languages={languages}
					value={selectedLanguage}
					onChange={handleLanguageChange}
					label="Language"
					allowClear={false}
				/>
				<SelectField
					options={levelOptions}
					label="Level"
					value={selectedLevel}
					onChange={setSelectedLevel}
					allowClear={false}
					labelHint={
						isEstimatedLevel && (
							<InfoHint label="How the level is estimated">
								We estimate the level of original books automatically, from how common their words
								are and how long their sentences are.
							</InfoHint>
						)
					}
				/>
			</div>
			<CustomProgress percent={toPercent(progress)} variant="readingOnBookPage" />
			{book.isOwner && pendingVersionsCount > 0 && (
				<p className="mb-4 font-medium text-ink-muted text-sm">
					{pendingVersionsCount === 1
						? '1 version is being prepared. It will appear here when it’s ready.'
						: `${pendingVersionsCount} versions are being prepared. They will appear here when they’re ready.`}
				</p>
			)}
			<div className="flex sm:flex-row flex-col gap-3 sm:gap-4">
				<Button
					variant="primary"
					icon={<CurrentlyReadingIcon />}
					className="w-full sm:flex-1"
					onClick={() =>
						void navigate(ROUTE_PATHS.readerPage(book.id, selectedOption.versionId), {
							state: { fromBookPage: true },
						})
					}
				>
					Start Reading
				</Button>
				<Button
					variant="default"
					icon={<DownloadIcon />}
					disabled={!selectedOption.file}
					onClick={() =>
						runGuarded(requireAuthAndVerifiedEmail, () => openInNewTab(selectedOption.file))
					}
				>
					Download
				</Button>
			</div>
		</section>
	)
}

export default ReadingOptionsCard
