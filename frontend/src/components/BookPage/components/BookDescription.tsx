import Title from '../../Title/Title'
import { useBookPageContext } from '../context/BookPageContext'

const BookDescription = () => {
	const { description } = useBookPageContext()

	return (
		<section className="mb-10">
			<Title titleType="h5" as="h2" className="mb-4">
				About this book
			</Title>
			<p className="text-base break-words whitespace-pre-line">
				{description || 'No description yet'}
			</p>
		</section>
	)
}

export default BookDescription
