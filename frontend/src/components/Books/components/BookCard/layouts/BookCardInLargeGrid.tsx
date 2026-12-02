import type { MouseEvent } from 'react'
import { requireAuthAndVerifiedEmail } from '../../../../../config/modalGuards'
import { getDownloadableVersions } from '../../../../../handlers/bookHandlers'
import { useGuardedAction } from '../../../../../hooks/useGuardedAction'
import { useOpenModal } from '../../../../../hooks/useOpenModal'
import { useReadingState } from '../../../../../hooks/useReadingState'
import Button from '../../../../Elements/Button/Button'
import DownloadIcon from '../../../../Elements/SVGElements/DownloadIcon'
import FavoritesIcon from '../../../../Elements/SVGElements/FavoritesIcon'
import BookCardParts from '../compound/BookCardParts'
import type { BookCardLayoutProps } from '../types'

const stopLinkNavigation = (event: MouseEvent) => {
	event.preventDefault()
	event.stopPropagation()
}

const BookCardInLargeGrid = ({
	book,
	isShowLevelBadge = false,
	fromList,
	children,
}: BookCardLayoutProps) => {
	const openModal = useOpenModal()
	const runGuarded = useGuardedAction()
	const { updateReadingState, isSaving } = useReadingState()
	const hasDownloads = getDownloadableVersions(book.gradedVersions).length > 0

	return (
		<BookCardParts.Root
			book={book}
			fromList={fromList}
			linkClassName="rounded-3xl outline-offset-4"
			cardClassName="h-full"
		>
			<BookCardParts.Cover className="group-hover:shadow-[0_12px_28px_-14px_color-mix(in_oklab,var(--palette-dark-navy)_45%,transparent)] rounded-3xl overflow-hidden transition-shadow duration-300">
				<BookCardParts.CoverImage className="group-hover:scale-[1.03] motion-reduce:group-hover:scale-100 transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none" />
				{isShowLevelBadge && <BookCardParts.LevelBadge isOverlay />}
				<div className="top-3 right-3 absolute flex flex-col gap-2">
					<Button
						variant="default"
						size="small"
						isActive={book.isFavorite}
						icon={<FavoritesIcon isFilledIcon={book.isFavorite} />}
						className="bg-raised hover:bg-hover shadow-card hover:shadow-none"
						aria-label={book.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
						aria-pressed={book.isFavorite}
						disabled={isSaving}
						onClick={(event) => {
							stopLinkNavigation(event)
							runGuarded(requireAuthAndVerifiedEmail, () =>
								updateReadingState(book.id, { isFavorite: !book.isFavorite }),
							)
						}}
					/>
					{hasDownloads && (
						<Button
							variant="neutral"
							size="small"
							icon={<DownloadIcon />}
							aria-label="Download"
							onClick={(event) => {
								stopLinkNavigation(event)
								openModal('downloadBook', { book })
							}}
						/>
					)}
				</div>
			</BookCardParts.Cover>
			<BookCardParts.Body>
				<BookCardParts.Tags />
				<BookCardParts.Title />
				<BookCardParts.Authors />
				{children}
			</BookCardParts.Body>
		</BookCardParts.Root>
	)
}

export default BookCardInLargeGrid
