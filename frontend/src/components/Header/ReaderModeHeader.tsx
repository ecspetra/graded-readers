import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { getReaderExitTarget, goTo } from '../../handlers/navigationHandlers'
import { resolveReaderSource } from '../../handlers/readerSource'
import { useBookQuery } from '../../hooks/useBookQuery'
import { useIsDesktop } from '../../hooks/useIsDesktop'
import { getBookData, useReaderStore } from '../../store/useReaderStore'
import LevelBadge from '../Elements/BookLevelBadge/BookLevelBadge'
import Button from '../Elements/Button/Button'
import CustomProgress from '../Elements/CustomProgress/CustomProgress'
import ArrowIcon from '../Elements/SVGElements/ArrowIcon'
import Title from '../Title/Title'
import MobileMenuButton from './MobileMenuButton'

interface ReaderModeHeaderProps {
	bookId: string
	sidebarWidth: number
}

const ReaderModeHeader = ({ bookId, sidebarWidth }: ReaderModeHeaderProps) => {
	const navigate = useNavigate()
	const location = useLocation()
	const [searchParams] = useSearchParams()
	const progressMap = useReaderStore((s) => s.progressMap)
	const pageInfo = useReaderStore((s) => s.pageInfo)
	const { data: book } = useBookQuery(bookId)

	const bookData = getBookData(progressMap, bookId)
	const { versionId } = resolveReaderSource(bookId, searchParams.get('version'), bookData.source)
	const version = versionId ? book?.gradedVersions.find((v) => v.id === versionId) : undefined
	const bookLevel = version ? [{ level: version.level, status: version.status }] : []

	const currentPageInfo = pageInfo?.bookId === bookId ? pageInfo : null

	const isDesktop = useIsDesktop()
	const headerWidth = isDesktop ? `calc(100% - ${sidebarWidth}px - 44px)` : 'calc(100% - 16px)'

	const handleExit = () => {
		const cameFromBookPage = (location.state as { fromBookPage?: boolean } | null)?.fromBookPage
		goTo(navigate, getReaderExitTarget(bookId, cameFromBookPage), { replace: true })
	}

	return (
		<header
			className="card--top-mask top-2 lg:top-4 right-2 lg:right-4 z-30 fixed rounded-[1.5rem] h-[60px] lg:h-[70px] overflow-hidden card"
			style={{ width: headerWidth }}
		>
			<div className="flex items-center gap-2 px-3 lg:px-6 h-full">
				<MobileMenuButton />
				<Button
					buttonType="text"
					buttonIcon={<ArrowIcon classNames="rotate-180" />}
					onClick={handleExit}
					classNames="flex-none"
				>
					<span className="hidden sm:inline">Exit</span>
				</Button>
				<div className="left-1/2 absolute px-2 max-w-[calc(100%-180px)] text-center leading-tight -translate-x-1/2 pointer-events-none">
					{book && (
						<Title titleType="h5" classNames="!mb-0 truncate">
							{book.title}
						</Title>
					)}
					{currentPageInfo && (
						<span className="block font-medium text-ink-muted text-xs">
							Page {currentPageInfo.currentPage} / {currentPageInfo.totalPages}
						</span>
					)}
				</div>
				{bookLevel.length > 0 && (
					<LevelBadge level={bookLevel} isHeaderLevelBadge classNames="hidden sm:flex ml-auto" />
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
