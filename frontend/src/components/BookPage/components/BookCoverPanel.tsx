import BookCover from '../../Elements/BookCover/BookCover'
import Button from '../../Elements/Button/Button'
import FavoritesIcon from '../../Elements/SVGElements/FavoritesIcon'
import FinishedBooksIcon from '../../Elements/SVGElements/FinishedBooksIcon'
import { useBookPageContext } from '../context/BookPageContext'

const BookCoverPanel: React.FC = () => {
	const book = useBookPageContext()

	return (
		<div className="flex-none w-full max-w-xs">
			<div className="top-[106px] sticky w-full">
				<BookCover src={book.cover?.original?.url} classNames="w-full rounded-2xl mb-6 card" />
				<Button buttonType="default" buttonIcon={<FavoritesIcon />} classNames="mb-2 w-full">
					Add to Favorites
				</Button>
				<Button buttonType="default" buttonIcon={<FinishedBooksIcon />} classNames="w-full">
					Mark as Finished
				</Button>
			</div>
		</div>
	)
}

export default BookCoverPanel
