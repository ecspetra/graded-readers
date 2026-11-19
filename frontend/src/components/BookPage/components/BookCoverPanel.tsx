import { requireAuthAndVerifiedEmail } from '../../../config/modalGuards'
import { useGuardedAction } from '../../../hooks/useGuardedAction'
import { useReadingState } from '../../../hooks/useReadingState'
import BookCover from '../../Elements/BookCover/BookCover'
import Button from '../../Elements/Button/Button'
import FavoritesIcon from '../../Elements/SVGElements/FavoritesIcon'
import FinishedBooksIcon from '../../Elements/SVGElements/FinishedBooksIcon'
import { useBookPageContext } from '../context/BookPageContext'

const BookCoverPanel: React.FC = () => {
	const book = useBookPageContext()
	const runGuarded = useGuardedAction()
	const { updateReadingState, isSaving } = useReadingState()

	const toggleFavorite = () =>
		runGuarded(requireAuthAndVerifiedEmail, () =>
			updateReadingState(book.id, { isFavorite: !book.isFavorite }),
		)

	const toggleFinished = () =>
		runGuarded(requireAuthAndVerifiedEmail, () =>
			updateReadingState(book.id, { isFinished: !book.isFinished }),
		)

	return (
		<div className="flex-none mx-auto lg:mx-0 w-full max-w-[240px] lg:max-w-xs">
			<div className="lg:top-[106px] lg:sticky w-full">
				<BookCover src={book.cover ?? undefined} classNames="w-full rounded-2xl mb-6 card" />
				<Button
					buttonType="default"
					buttonIcon={<FavoritesIcon isFilledIcon={book.isFavorite} />}
					isButtonActivated={book.isFavorite}
					aria-pressed={book.isFavorite}
					onClick={toggleFavorite}
					isDisabled={isSaving}
					classNames="mb-2 w-full"
				>
					{book.isFavorite ? 'In Favorites' : 'Add to Favorites'}
				</Button>
				<Button
					buttonType="default"
					buttonIcon={<FinishedBooksIcon isFilledIcon={book.isFinished} />}
					isButtonActivated={book.isFinished}
					aria-pressed={book.isFinished}
					onClick={toggleFinished}
					isDisabled={isSaving}
					classNames="w-full"
				>
					{book.isFinished ? 'Finished' : 'Mark as Finished'}
				</Button>
			</div>
		</div>
	)
}

export default BookCoverPanel
