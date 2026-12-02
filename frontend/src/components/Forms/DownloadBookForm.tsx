import { useNavigate } from 'react-router-dom'
import { getLevelLabel } from '../../config/languageLevelFilters'
import { requireAuthAndVerifiedEmail } from '../../config/modalGuards'
import { ROUTE_PATHS } from '../../constants/routes'
import { getLanguageName } from '../../handlers/languageHandlers'
import { useGuardedAction } from '../../hooks/useGuardedAction'
import { useToastApi } from '../../hooks/useToastApi'
import type { ApiBookDetail } from '../../types/book'
import { openInNewTab } from '../../utils/file'
import BookCover from '../Elements/BookCover/BookCover'
import BookLevelBadge from '../Elements/BookLevelBadge/BookLevelBadge'
import Button from '../Elements/Button/Button'
import DetailsList from '../Elements/DetailsList/DetailsList'
import CurrentlyReadingIcon from '../Elements/SVGElements/CurrentlyReadingIcon'
import DownloadIcon from '../Elements/SVGElements/DownloadIcon'
import ExpandIcon from '../Elements/SVGElements/ExpandIcon'
import FileIcon from '../Elements/SVGElements/FileIcon'
import IconTile from '../Elements/SVGElements/IconTile'
import LanguageIcon from '../Elements/SVGElements/LanguageIcon'
import LevelIcon from '../Elements/SVGElements/LevelIcon'
import ShareIcon from '../Elements/SVGElements/ShareIcon'
import ThinTickIcon from '../Elements/SVGElements/ThinTickIcon'
import Title from '../Title/Title'
import PanelCard from './PanelCard'

interface DownloadBookFormProps {
	book: ApiBookDetail
	gradedVersionId: string
}

const isAbortError = (error: unknown) =>
	error instanceof DOMException && error.name === 'AbortError'

const DownloadBookForm = ({ book, gradedVersionId }: DownloadBookFormProps) => {
	const navigate = useNavigate()
	const { toast } = useToastApi()
	const runGuarded = useGuardedAction()
	const gradedVersion = book.gradedVersions.find((version) => version.id === gradedVersionId)

	const handleShare = async () => {
		const url = `${window.location.origin}${ROUTE_PATHS.bookPage(book.id)}`
		try {
			if (typeof navigator.share === 'function') {
				await navigator.share({ title: book.title, url })
			} else {
				await navigator.clipboard.writeText(url)
				toast.success('Link copied to clipboard')
			}
		} catch (error) {
			if (!isAbortError(error)) toast.error('Could not share the link')
		}
	}

	return (
		<div className="w-full max-w-2xl">
			<PanelCard
				className="mb-8 sm:mb-10"
				header={
					<>
						<IconTile icon={<ThinTickIcon />} size="small" variant="tinted" />
						<Title titleType="h5" as="h2">
							Conversion Details
						</Title>
					</>
				}
			>
				<span className="block relative mx-auto mb-6 w-fit">
					<BookCover
						src={book.cover}
						alt={`Cover of ${book.title}`}
						className="block shadow-card rounded-2xl max-w-[220px]"
					/>
					<BookLevelBadge
						versions={gradedVersion ? [gradedVersion] : []}
						className="top-2 right-2 absolute"
						hasBackground
					/>
				</span>
				<DetailsList
					className="mb-6"
					items={[
						{
							label: 'File Name',
							value: gradedVersion?.file?.split('/').pop() ?? '—',
							Icon: FileIcon,
						},
						{
							label: 'Target Language',
							value: gradedVersion ? getLanguageName(gradedVersion.language) : '—',
							Icon: LanguageIcon,
						},
						{ label: 'Target Level', value: getLevelLabel(gradedVersion?.level), Icon: LevelIcon },
					]}
				/>
				<div className="flex sm:flex-row flex-col gap-3 sm:gap-4">
					<Button
						variant="primary"
						icon={<DownloadIcon />}
						className="w-full"
						disabled={!gradedVersion?.file}
						onClick={() =>
							runGuarded(requireAuthAndVerifiedEmail, () => openInNewTab(gradedVersion?.file))
						}
					>
						Download book
					</Button>
					<Button
						variant="default"
						icon={<CurrentlyReadingIcon />}
						className="w-full"
						onClick={() => void navigate(ROUTE_PATHS.readerPage(book.id, gradedVersionId))}
					>
						Start Reading
					</Button>
				</div>
			</PanelCard>
			<div className="flex flex-wrap justify-between items-center gap-4 w-full">
				<Button
					variant="text"
					className="text-ink-muted"
					icon={<ShareIcon />}
					onClick={() => void handleShare()}
				>
					Share result
				</Button>
				<Button
					variant="text"
					className="text-ink-muted"
					icon={<ExpandIcon />}
					onClick={() => void navigate(ROUTE_PATHS.bookPage(book.id))}
				>
					Go to Book Page
				</Button>
			</div>
		</div>
	)
}

export default DownloadBookForm
