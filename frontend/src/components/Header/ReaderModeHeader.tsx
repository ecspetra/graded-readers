import { useLocation, useNavigate } from 'react-router-dom'
import { type LANGUAGE_LEVEL_KEY } from '../../config/languageLevelFilters'
import { getReaderExitTarget, goTo } from '../../handlers/navigationHandlers'
import { useReaderStore } from '../../store/useReaderStore'
import LevelBadge from '../Elements/BookLevelBadge/BookLevelBadge'
import Button from '../Elements/Button/Button'
import CustomProgress from '../Elements/CustomProgress/CustomProgress'
import ArrowIcon from '../Elements/SVGElements/ArrowIcon'
import Title from '../Title/Title'
import { getExampleBookById } from './Header.utils'

interface ReaderModeHeaderProps {
	bookId: string
	sidebarWidth: number
}

const ReaderModeHeader: React.FC<ReaderModeHeaderProps> = ({ bookId, sidebarWidth }) => {
	const navigate = useNavigate()
	const location = useLocation()
	const { progressMap, userId } = useReaderStore()

	const bookText = getExampleBookById(bookId)
	const totalPages = bookText?.pages.length ?? 0
	const bookLevel = (bookText?.level ?? []).map((level) => ({
		level: level as LANGUAGE_LEVEL_KEY,
		status: 'done',
	}))

	const bookProgress = userId ? (progressMap[bookId]?.progress ?? 0) : 0
	const currentPage = userId ? (progressMap[bookId]?.currentPage ?? 0) : 0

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
					{bookText && (
						<>
							<Title titleType="h5">{bookText.title}</Title>
							<span className="block font-medium text-text_secondary_color text-xs">
								Page {currentPage + 1} / {totalPages}
							</span>
						</>
					)}
				</div>
				{bookLevel.length > 0 && (
					<LevelBadge level={bookLevel} isHeaderLevelBadge classNames="ml-auto" />
				)}
			</div>
			<CustomProgress
				progress={bookProgress}
				variant="readingProgressInHeader"
				isStaticStyle
				classNames="absolute bottom-0 left-6 right-6"
			/>
		</header>
	)
}

export default ReaderModeHeader
