import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { getReaderExitTarget, goTo } from '../../handlers/navigationHandlers'
import { resolveReaderSource } from '../../handlers/readerSource'
import { useBookQuery } from '../../hooks/useBookQuery'
import { getBookData, useReaderStore } from '../../store/useReaderStore'
import LevelBadge from '../Elements/BookLevelBadge/BookLevelBadge'
import Button from '../Elements/Button/Button'
import CustomProgress from '../Elements/CustomProgress/CustomProgress'
import ArrowIcon from '../Elements/SVGElements/ArrowIcon'
import Title from '../Title/Title'

interface ReaderModeHeaderProps {
	bookId: string
	sidebarWidth: number
}

const ReaderModeHeader: React.FC<ReaderModeHeaderProps> = ({ bookId, sidebarWidth }) => {
	const navigate = useNavigate()
	const location = useLocation()
	const [searchParams] = useSearchParams()
	const { progressMap, pageInfo } = useReaderStore()
	const { data: book } = useBookQuery(bookId)

	const bookData = getBookData(progressMap, bookId)
	const { versionId } = resolveReaderSource(bookId, searchParams.get('version'), bookData.source)
	const version = versionId ? book?.gradedVersions?.find((v) => v.id === versionId) : undefined
	const bookLevel = version ? [{ level: version.level, status: version.status }] : []

	const currentPageInfo = pageInfo?.bookId === bookId ? pageInfo : null

	const handleExit = () => {
		const cameFromBookPage = (location.state as { fromBookPage?: boolean } | null)?.fromBookPage
		goTo(navigate, getReaderExitTarget(bookId, cameFromBookPage), { replace: true })
	}

	return (
		<header
			className="card--top-mask top-4 right-4 z-30 fixed rounded-[1.5rem] h-[70px] overflow-hidden card"
			style={{ width: `calc(100% - ${sidebarWidth}px - 44px)` }}
		>
			<div className="flex items-center px-6 h-full">
				<Button
					buttonType="text"
					buttonIcon={<ArrowIcon classNames="rotate-180" />}
					onClick={handleExit}
				>
					Exit
				</Button>
				<div className="left-1/2 absolute text-center leading-tight -translate-x-1/2 pointer-events-none">
					{book && <Title titleType="h5">{book.title}</Title>}
					{currentPageInfo && (
						<span className="block font-medium text-ink-muted text-xs">
							Page {currentPageInfo.currentPage} / {currentPageInfo.totalPages}
						</span>
					)}
				</div>
				{bookLevel.length > 0 && (
					<LevelBadge level={bookLevel} isHeaderLevelBadge classNames="ml-auto" />
				)}
			</div>
			<CustomProgress
				progress={bookData.progress}
				variant="readingProgressInHeader"
				isStaticStyle
				classNames="absolute bottom-0 left-6 right-6"
			/>
		</header>
	)
}

export default ReaderModeHeader
