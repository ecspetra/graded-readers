import React from 'react'
import { requireAuthAndVerifiedEmail } from '../../../../../config/modalGuards'
import { useGuardedAction } from '../../../../../hooks/useGuardedAction'
import { useOpenModal } from '../../../../../hooks/useOpenModal'
import { useReadingState } from '../../../../../hooks/useReadingState'
import { type BookListItem } from '../../../../../types/book'
import Button from '../../../../Elements/Button/Button'
import DownloadIcon from '../../../../Elements/SVGElements/DownloadIcon'
import FavoritesIcon from '../../../../Elements/SVGElements/FavoritesIcon'
import BookCardParts from '../compound/BookCardParts'

interface BookCardInLargeGridProps {
	book: BookListItem
	isShowLevelBadge?: boolean
	children?: React.ReactNode
}

const BookCardInLargeGrid: React.FC<BookCardInLargeGridProps> = ({
	book,
	isShowLevelBadge = false,
	children,
}) => {
	const openModal = useOpenModal()
	const runGuarded = useGuardedAction()
	const { updateReadingState, isSaving } = useReadingState()
	const hasDownloads = book.gradedVersions.some((v) => v.status === 'done' && v.file)

	const handleDownloadClick = (e: React.MouseEvent) => {
		e.preventDefault()
		e.stopPropagation()
		openModal('downloadBook', { book })
	}

	const handleFavoritesClick = (e: React.MouseEvent) => {
		e.preventDefault()
		e.stopPropagation()
		runGuarded(requireAuthAndVerifiedEmail, () =>
			updateReadingState(book.id, { isFavorite: !book.isFavorite }),
		)
	}

	const handleCardClick = (e: React.MouseEvent) => {
		const target = e.target as HTMLElement

		if (target.closest('button')) {
			e.preventDefault()
			return
		}
	}

	return (
		<BookCardParts.Root
			book={book}
			onClick={handleCardClick}
			isUseTransition
			linkClassNames="block rounded-3xl outline-offset-4"
			cardClassNames="h-full"
		>
			<BookCardParts.Cover classNames="block relative rounded-3xl overflow-hidden transition-shadow duration-300 group-hover:shadow-[0_12px_28px_-14px_color-mix(in_oklab,var(--palette-dark-navy)_45%,transparent)]">
				<BookCardParts.CoverImage classNames="block transition-transform duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] group-hover:scale-[1.03] motion-reduce:transition-none motion-reduce:group-hover:scale-100" />
				{isShowLevelBadge && (
					<BookCardParts.LevelBadge isAbsolutePositioned />
				)}
				{/* Та же кнопка, что «Add to Favorites» на странице книги, только без текста
				    и белая с тенью, как соседняя кнопка скачивания на обложке */}
				<Button
					buttonType="default"
					isButtonActivated={book.isFavorite}
					buttonSize="small"
					buttonIcon={<FavoritesIcon isFilledIcon={book.isFavorite} />}
					classNames="absolute top-3 right-3 !bg-raised hover:!bg-hover card-shadow hover:shadow-none"
					aria-label={book.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
					aria-pressed={book.isFavorite}
					onClick={handleFavoritesClick}
					isDisabled={isSaving}
				/>
				{hasDownloads && (
					<Button
						buttonType="neutral"
						buttonSize="small"
						buttonIcon={<DownloadIcon />}
						classNames="absolute top-14 right-3"
						aria-label="Download"
						onClick={handleDownloadClick}
					/>
				)}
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
