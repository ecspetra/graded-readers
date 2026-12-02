import { useLocation, useNavigate, useSearchParams } from 'react-router-dom'
import { getReaderExitTarget, goTo } from '../../handlers/navigationHandlers'
import { resolveReaderSource } from '../../handlers/readerSource'
import { useBookQuery } from '../../hooks/useBookQuery'
import { getBookData, useReaderStore } from '../../store/useReaderStore'
import { toPercent } from '../../utils/number'
import BookLevelBadge from '../Elements/BookLevelBadge/BookLevelBadge'
import Button from '../Elements/Button/Button'
import CustomProgress from '../Elements/CustomProgress/CustomProgress'
import ArrowIcon from '../Elements/SVGElements/ArrowIcon'
import Title from '../Title/Title'
import MobileMenuButton from './MobileMenuButton'
import { useHeaderStyle } from './useHeaderStyle'

interface ReaderModeHeaderProps {
	bookId: string
}

const isFromBookPage = (state: unknown) =>
	typeof state === 'object' &&
	state !== null &&
	'fromBookPage' in state &&
	state.fromBookPage === true

const ReaderModeHeader = ({ bookId }: ReaderModeHeaderProps) => {
	const navigate = useNavigate()
	const location = useLocation()
	const [searchParams] = useSearchParams()
	const progressMap = useReaderStore((state) => state.progressMap)
	const bookData = getBookData(progressMap, bookId)
	const pageInfo = useReaderStore((state) => state.pageInfo)
	const headerStyle = useHeaderStyle()
	const { data: book } = useBookQuery(bookId)

	const { versionId } = resolveReaderSource(bookId, searchParams.get('version'), bookData.source)
	const version = versionId ? book?.gradedVersions.find((v) => v.id === versionId) : undefined
	const currentPageInfo = pageInfo?.bookId === bookId ? pageInfo : null

	const handleExit = () =>
		goTo(navigate, getReaderExitTarget(bookId, isFromBookPage(location.state)), { replace: true })

	return (
		<header
			style={headerStyle}
			className="top-2 lg:top-4 right-2 lg:right-4 z-30 fixed rounded-3xl w-[calc(100%-1rem)] h-[60px] lg:h-[70px] overflow-hidden card card-top-mask"
		>
			<div className="flex items-center gap-2 px-2 sm:px-3 lg:px-6 h-full">
				<MobileMenuButton />
				<Button
					variant="text"
					icon={<ArrowIcon className="rotate-180" />}
					onClick={handleExit}
					className="flex-none max-sm:p-2"
					aria-label="Exit reader"
				>
					<span className="max-sm:hidden">Exit</span>
				</Button>
				<div className="flex-1 px-2 min-w-0 text-center leading-tight">
					{book && (
						<Title titleType="h5" as="h1" className="text-base sm:text-lg truncate">
							{book.title}
						</Title>
					)}
					{currentPageInfo && (
						<span className="block font-medium text-ink-muted text-xs tabular-nums">
							Page {currentPageInfo.currentPage} / {currentPageInfo.totalPages}
						</span>
					)}
				</div>
				{version ? (
					<BookLevelBadge
						versions={[version]}
						isLarge
						className="max-sm:hidden flex-none ml-auto"
					/>
				) : (
					<span className="max-sm:hidden flex-none w-16" />
				)}
				<span className="sm:hidden flex-none w-[38px]" />
			</div>
			<CustomProgress
				percent={toPercent(bookData.progress)}
				variant="bar"
				className="right-6 bottom-0 left-6 absolute"
			/>
		</header>
	)
}

export default ReaderModeHeader
