import { requireAuthAndVerifiedEmail } from '../../../config/modalGuards'
import { useGuardedAction } from '../../../hooks/useGuardedAction'
import { useReadingState } from '../../../hooks/useReadingState'
import BookCover from '../../Elements/BookCover/BookCover'
import Button from '../../Elements/Button/Button'
import FavoritesIcon from '../../Elements/SVGElements/FavoritesIcon'
import FinishedBooksIcon from '../../Elements/SVGElements/FinishedBooksIcon'
import { useBookPageContext } from '../context/BookPageContext'

const BookCoverPanel = () => {
	const book = useBookPageContext()
	const runGuarded = useGuardedAction()
	const { updateReadingState, isSaving } = useReadingState()

	const toggle = (field: 'isFavorite' | 'isFinished') =>
		runGuarded(requireAuthAndVerifiedEmail, () =>
			updateReadingState(book.id, { [field]: !book[field] }),
		)

	return (
		<div className="flex-none mx-auto lg:mx-0 w-full max-w-[240px] lg:max-w-xs">
			<div className="lg:top-[106px] lg:sticky flex flex-col gap-2 w-full">
				<BookCover
					src={book.cover}
					alt={`Cover of ${book.title}`}
					className="mb-4 rounded-2xl w-full card"
				/>
				<Button
					variant="default"
					icon={<FavoritesIcon isFilledIcon={book.isFavorite} />}
					isActive={book.isFavorite}
					aria-pressed={book.isFavorite}
					onClick={() => toggle('isFavorite')}
					disabled={isSaving}
					className="w-full"
				>
					{book.isFavorite ? 'In Favorites' : 'Add to Favorites'}
				</Button>
				<Button
					variant="default"
					icon={<FinishedBooksIcon isFilledIcon={book.isFinished} />}
					isActive={book.isFinished}
					aria-pressed={book.isFinished}
					onClick={() => toggle('isFinished')}
					disabled={isSaving}
					className="w-full"
				>
					{book.isFinished ? 'Finished' : 'Mark as Finished'}
				</Button>
			</div>
		</div>
	)
}

export default BookCoverPanel
