import { useNavigate, useParams } from 'react-router-dom'
import { requireAuthAndVerifiedEmail } from '../../../../config/modalGuards'
import { useGuardedAction } from '../../../../hooks/useGuardedAction'
import { useBookPageContext } from '../../context/BookPageContext'
import { useBookProgress } from '../../hooks/useBookProgress'
import { getSourcePosition } from '../../../../store/useReaderStore'
import Button from '../../../Elements/Button/Button'
import CustomProgress from '../../../Elements/CustomProgress/CustomProgress'
import LanguageSelect from '../../../Elements/LanguageSelect/LanguageSelect'
import SelectField from '../../../Elements/SelectField/SelectField'
import CurrentlyReadingIcon from '../../../Elements/SVGElements/CurrentlyReadingIcon'
import DownloadIcon from '../../../Elements/SVGElements/DownloadIcon'
import MulticolorIcon from '../../../Elements/SVGElements/MulticolorIcon'
import ReadingOptionsIcon from '../../../Elements/SVGElements/ReadingOptionsIcon'
import Title from '../../../Title/Title'
import { ROUTE_PATHS } from '../../../../constants/routes'
import { useReadingOptions } from './useReadingOptions'

const ReadingOptionsCard: React.FC = () => {
	const { bookId } = useParams<{ bookId: string }>()
	const navigate = useNavigate()
	const book = useBookPageContext()
	const { bookProgress } = useBookProgress(bookId)
	const {
		selectedLanguage,
		selectedLevel,
		setSelectedLevel,
		availableLanguages,
		levelOptions,
		handleLanguageChange,
		handleDownload,
		canDownload,
		selectedVersionId,
		pendingVersionsCount,
		selectedSource,
	} = useReadingOptions(book, bookProgress.source)
	// Прогресс выбранного языка и уровня: у оригинала и каждой версии он свой.
	// Локальный — с этого устройства, серверный — с любого; берём больший
	const progress = Math.max(
		getSourcePosition(bookProgress, selectedSource).progress,
		book.sourceProgress[selectedSource] ?? 0,
	)
	const handleStartReading = () =>
		navigate(ROUTE_PATHS.readerPage(bookId!, selectedVersionId), {
			state: { fromBookPage: true },
		})
	const runGuarded = useGuardedAction()
	const handleDownloadClick = () => runGuarded(requireAuthAndVerifiedEmail, handleDownload)

	return (
		<div className="mb-12 p-6 w-full card card--reading-settings">
			<div className="flex items-center gap-4 mb-8">
				<MulticolorIcon icon={<ReadingOptionsIcon />} />
				<div>
					<Title titleType="h5">Reading Options</Title>
					<p className="font-medium text-ink-muted text-sm">
						Read the original or one of the adapted versions
					</p>
				</div>
			</div>
			<div className="flex sm:flex-row flex-col gap-4 mb-6 pb-6 border-line border-b">
				<LanguageSelect
					availableLanguages={availableLanguages}
					selectedLanguage={selectedLanguage}
					onChange={handleLanguageChange}
					label="Language"
					placeholder=""
					allowClear={false}
				/>
				<SelectField
					options={levelOptions}
					label="Level"
					placeholder=""
					value={selectedLevel}
					onChange={(level) => setSelectedLevel(String(level))}
					allowClear={false}
				/>
			</div>
			<CustomProgress
				isStaticStyle
				progress={progress}
				variant="readingProgressOnBookPage"
			/>
			{book.isOwner && pendingVersionsCount > 0 && (
				<p className="mb-4 font-medium text-ink-muted text-sm">
					{pendingVersionsCount === 1
						? '1 version is being prepared. It will appear here when it’s ready.'
						: `${pendingVersionsCount} versions are being prepared. They will appear here when they’re ready.`}
				</p>
			)}
			<div className="flex sm:flex-row flex-col gap-4">
				<Button
					buttonIcon={<CurrentlyReadingIcon />}
					buttonType="primary"
					onClick={handleStartReading}
					classNames="w-full"
				>
					Start Reading
				</Button>
				<Button
					buttonIcon={<DownloadIcon />}
					buttonType="default"
					onClick={handleDownloadClick}
					isDisabled={!canDownload}
				>
					Download
				</Button>
			</div>
		</div>
	)
}

export default ReadingOptionsCard
