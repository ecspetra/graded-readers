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

type ConversionDetailsField = {
	label: string
	value: string
	iconType: 'file' | 'language' | 'level'
}

interface DownloadBookFormProps {
	book: ApiBookDetail
	gradedVersionId: number
}

const DownloadBookForm: React.FC<DownloadBookFormProps> = ({ book, gradedVersionId }) => {
	const navigate = useNavigate()
	const { toast } = useToastApi()
	const runGuarded = useGuardedAction()
	const gradedVersion = book.gradedVersions.find((v) => v.id === gradedVersionId)

	const handleDownload = () => {
		if (!gradedVersion) return
		window.open(gradedVersion.file.url, '_blank')
	}

	const handleDownloadClick = () => runGuarded(requireAuthAndVerifiedEmail, handleDownload)

	const handleStartReading = () => {
		navigate(ROUTE_PATHS.readerPage(book.id))
	}

	const handleGoToBookPage = () => {
		navigate(ROUTE_PATHS.bookPage(book.id))
	}

	const handleShare = async () => {
		const url = `${window.location.origin}${ROUTE_PATHS.bookPage(book.id)}`

		try {
			if (navigator.share) {
				await navigator.share({ title: book.title, url })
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
			value: gradedVersion?.file.fileName ?? '—',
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
			<div className="bg-white shadow-[0px_14px_30px_rgba(var(--color-slate-blue),0.1)] mb-10 card-border rounded-3xl w-full">
				<div className="flex justify-start items-center gap-4 bg-[rgba(var(--color-light-gray),0.5)] p-6 border-mist_gray border-b rounded-t-3xl">
					<MonocolorIcon icon={<ThinTickIcon />} />
					<Title titleType="h5">Conversion Details</Title>
				</div>
				<div className="p-6">
					<span className="block relative mx-auto mb-6 w-fit">
						<BookCover
							src={book.cover?.original?.url}
							classNames="block max-w-[220px] rounded-2xl card-shadow"
						/>
						<LevelBadge
							level={gradedVersion ? [gradedVersion] : []}
							classNames="top-[8px] right-[8px] absolute"
							isShowBackground={true}
						/>
					</span>
					<div className="mb-6 px-4 border rounded-xl boorder-pale_gray">
						{CONVERSION_DETAILS_FIELDS.map((field) => {
							const Icon = CONVERSION_DETAILS_ICON_TYPES[field.iconType]

							return (
								<div
									key={field.label}
									className="flex justify-between items-center py-4 border-mist_gray [&:not(:last-child)]:border-b font-bold"
								>
									<span className="block flex justify-start items-center gap-2 text-text_secondary_color">
										{Icon && <Icon classNames="size-5" />}
										<span className="block text-sm">{field.label}</span>
									</span>
									<span className="block">{field.value}</span>
								</div>
							)
						})}
					</div>
					<div className="flex justify-between gap-4 center">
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
					classNames="text-text_secondary_color"
					buttonIcon={<ShareIcon classNames="size-5" />}
					onClick={handleShare}
				>
					Share result
				</Button>
				<Button
					buttonType="text"
					classNames="text-text_secondary_color"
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
