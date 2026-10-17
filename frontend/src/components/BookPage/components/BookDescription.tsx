import { useBookPageContext } from '../context/BookPageContext'
import Title from '../../Title/Title'

const BookDescription: React.FC = () => {
	const book = useBookPageContext()

	return (
		<div className="mb-10">
			<Title titleType="h5" classNames="mb-4">
				About this book
			</Title>
			<p className="text-base">{book.description ? book.description : 'No description yet'}</p>
		</div>
	)
}

export default BookDescription
