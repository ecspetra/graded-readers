import React from 'react'
import { requireAuthAndVerifiedEmail } from '../../../../../config/modalGuards'
import { useGuardedAction } from '../../../../../hooks/useGuardedAction'
import { useOpenModal } from '../../../../../hooks/useOpenModal'
import { type BookListItem } from '../../../../../types/book'
import Button from '../../../../Elements/Button/Button'
import DownloadIcon from '../../../../Elements/SVGElements/DownloadIcon'
import FavoritesIcon from '../../../../Elements/SVGElements/FavoritesIcon'
import { useBooksListContext } from '../../../../Lists/BooksList/context'
import BookCardParts from '../compound/BookCardParts'

interface BookCardInLargeGridProps {
	book: BookListItem
}

const BookCardInLargeGrid: React.FC<BookCardInLargeGridProps> = ({ book }) => {
	const { updateBook } = useBooksListContext()
	const openModal = useOpenModal()
	const runGuarded = useGuardedAction()

	const handleDownloadClick = (e: React.MouseEvent) => {
		e.preventDefault()
		e.stopPropagation()
		openModal('downloadBook', { book })
	}

	const handleFavoritesClick = (e: React.MouseEvent) => {
		e.preventDefault()
		e.stopPropagation()
		runGuarded(requireAuthAndVerifiedEmail, () => {
			// TODO: wire up the real toggle-favorite call once the API exists
		})
	}

	const handleCardClick = (e: React.MouseEvent) => {
		const target = e.target as HTMLElement

		if (target.closest('button')) {
			e.preventDefault()
			return
		}

		if (book.isBookLevelsUpdated) {
			updateBook(book.id, { isBookLevelsUpdated: false })
		}
	}

	return (
		<BookCardParts.Root
			book={book}
			onClick={handleCardClick}
			isUsePadding
			isUseTransition
			cardClassNames="group-hover:shadow-[0_4px_14px_rgba(var(--color-dark-navy),0.1)] h-full card"
		>
			<BookCardParts.Cover>
				<BookCardParts.CoverImage />
				<BookCardParts.LevelBadge
					isBookLevelsUpdated={book.isBookLevelsUpdated}
					isAbsolutePositioned
				/>
			</BookCardParts.Cover>
			<BookCardParts.Body pinFooterToBottom>
				<span className="mb-3">
					<BookCardParts.Tags />
					<BookCardParts.Title />
					<BookCardParts.Authors classNames="mb-8 font-medium" />
				</span>
				<span className="flex justify-between items-center gap-2 mt-auto">
					<Button
						buttonType="default"
						buttonSize="small"
						buttonIcon={<DownloadIcon />}
						classNames="w-full"
						onClick={handleDownloadClick}
					>
						Download
					</Button>
					<Button
						buttonType="default"
						isButtonActivated={book.isFavoriteBook}
						buttonSize="small"
						buttonIcon={<FavoritesIcon isFilledIcon={book.isFavoriteBook} />}
						classNames="flex-none"
						onClick={handleFavoritesClick}
					/>
				</span>
			</BookCardParts.Body>
		</BookCardParts.Root>
	)
}

export default BookCardInLargeGrid
