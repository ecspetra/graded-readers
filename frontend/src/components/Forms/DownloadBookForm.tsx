import { useNavigate } from 'react-router-dom'
import { useToastApi } from '../../api/toast-api'
import { getLevelLabel } from '../../config/languageLevelFilters'
import { requireAuthAndVerifiedEmail } from '../../config/modalGuards'
import { ROUTE_PATHS } from '../../constants/routes'
import { getLanguageName } from '../../handlers/languageHandlers'
import { useGuardedAction } from '../../hooks/useGuardedAction'
import { type ApiBookDetail } from '../../types/book'
import BookCover from '../Elements/BookCover/BookCover'
import LevelBadge from '../Elements/BookLevelBadge/BookLevelBadge'
import Button from '../Elements/Button/Button'
import CurrentlyReadingIcon from '../Elements/SVGElements/CurrentlyReadingIcon'
import DownloadIcon from '../Elements/SVGElements/DownloadIcon'
import ExpandIcon from '../Elements/SVGElements/ExpandIcon'
import FileIcon from '../Elements/SVGElements/FileIcon'
import LanguageIcon from '../Elements/SVGElements/LanguageIcon'
import LevelIcon from '../Elements/SVGElements/LevelIcon'
import MonocolorIcon from '../Elements/SVGElements/MonocolorIcon'
import ShareIcon from '../Elements/SVGElements/ShareIcon'
import ThinTickIcon from '../Elements/SVGElements/ThinTickIcon'
import Title from '../Title/Title'

const CONVERSION_DETAILS_ICON_TYPES = {
	file: FileIcon,
	language: LanguageIcon,
	level: LevelIcon,
} as const

interface ConversionDetailsField {
	label: string
	value: string
	iconType: 'file' | 'language' | 'level'
}

interface DownloadBookFormProps {
	book: ApiBookDetail
	gradedVersionId: string
}

const DownloadBookForm = ({ book, gradedVersionId }: DownloadBookFormProps) => {
	const navigate = useNavigate()
	const { toast } = useToastApi()
	const runGuarded = useGuardedAction()
	const gradedVersion = book.gradedVersions.find((v) => v.id === gradedVersionId)

	const handleDownload = () => {
		if (!gradedVersion?.file) return
		window.open(gradedVersion.file, '_blank', 'noopener')
	}

	const handleDownloadClick = () => runGuarded(requireAuthAndVerifiedEmail, handleDownload)

	const handleStartReading = () => {
		void navigate(ROUTE_PATHS.readerPage(book.id, gradedVersionId))
	}

	const handleGoToBookPage = () => {
		void navigate(ROUTE_PATHS.bookPage(book.id))
	}

	const handleShare = async () => {
		const url = `${window.location.origin}${ROUTE_PATHS.bookPage(book.id)}`

		try {
			const { share } = navigator as Partial<Navigator>
			if (share) {
				await share.call(navigator, { title: book.title, url })
			} else {
				await navigator.clipboard.writeText(url)
				toast.success('Link copied to clipboard')
			}
		} catch {
			// share sheet cancelled or clipboard blocked — nothing actionable to show
		}
	}

	const CONVERSION_DETAILS_FIELDS: ConversionDetailsField[] = [
		{
			label: 'File Name',
			value: gradedVersion?.file?.split('/').pop() ?? '—',
			iconType: 'file',
		},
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
		<div className="w-full max-w-2xl">
			<div className="bg-card shadow-panel mb-10 card-border rounded-3xl w-full">
				<div className="flex items-center gap-4 bg-subtle/50 p-6 border-line border-b rounded-t-3xl">
					<MonocolorIcon icon={<ThinTickIcon />} />
					<Title titleType="h5">Conversion Details</Title>
				</div>
				<div className="p-4 sm:p-6">
					<span className="block relative mx-auto mb-6 w-fit">
						<BookCover
							src={book.cover ?? undefined}
							classNames="block max-w-[220px] rounded-2xl card-shadow"
						/>
						<LevelBadge
							level={gradedVersion ? [gradedVersion] : []}
							classNames="top-[8px] right-[8px] absolute"
							isShowBackground={true}
						/>
					</span>
					<div className="mb-6 px-4 border rounded-xl">
						{CONVERSION_DETAILS_FIELDS.map((field) => {
							const Icon = CONVERSION_DETAILS_ICON_TYPES[field.iconType]

							return (
								<div
									key={field.label}
									className="flex justify-between items-center gap-4 py-4 border-line [&:not(:last-child)]:border-b font-bold"
								>
									<span className="flex items-center gap-2 text-ink-muted">
										<Icon classNames="size-5" />
										<span className="block text-sm">{field.label}</span>
									</span>
									<span className="block min-w-0 text-right break-all">{field.value}</span>
								</div>
							)
						})}
					</div>
					<div className="flex sm:flex-row flex-col justify-between gap-4">
						<Button
							buttonType="primary"
							onClick={handleDownloadClick}
							buttonIcon={<DownloadIcon classNames="size-5" />}
							classNames="w-full"
						>
							Download book
						</Button>
						<Button
							buttonType="default"
							classNames="w-full"
							buttonIcon={<CurrentlyReadingIcon classNames="size-5" />}
							onClick={handleStartReading}
						>
							Start Reading
						</Button>
					</div>
				</div>
			</div>
			<div className="flex justify-between items-center gap-4 w-full">
				<Button
					buttonType="text"
					classNames="text-ink-muted"
					buttonIcon={<ShareIcon classNames="size-5" />}
					onClick={() => void handleShare()}
				>
					Share result
				</Button>
				<Button
					buttonType="text"
					classNames="text-ink-muted"
					buttonIcon={<ExpandIcon classNames="size-5" />}
					onClick={handleGoToBookPage}
				>
					Go to Book Page
				</Button>
			</div>
		</div>
	)
}

export default DownloadBookForm
