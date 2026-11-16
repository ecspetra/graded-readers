import { useNavigate, useParams } from 'react-router-dom'
import { requireAuthAndVerifiedEmail } from '../../../../config/modalGuards'
import { useGuardedAction } from '../../../../hooks/useGuardedAction'
import { useBookPageContext } from '../../context/BookPageContext'
import { useBookProgress } from '../../hooks/useBookProgress'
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
		selectedVersionId,
	} = useReadingOptions(book.gradedVersions ?? [])
	// Без готовых версий читается оригинал книги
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
						Choose from the versions you’ve created for this book
					</p>
				</div>
			</div>
			<div className="flex gap-4 mb-6 pb-6 border-line border-b">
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
				progress={bookProgress.progress}
				variant="readingProgressOnBookPage"
			/>
			<div className="flex gap-4">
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
					isDisabled={!selectedLanguage || !selectedLevel}
				>
					Download
				</Button>
			</div>
		</div>
	)
}

export default ReadingOptionsCard
