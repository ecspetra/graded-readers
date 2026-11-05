import bookPageImageLight from '../../../assets/book-page-image-light.svg'

const BookPageImage = () => {

	return (
		<div className="top-0 left-1/2 absolute opacity-50 w-screen overflow-hidden -translate-x-1/2">
			<img
				src={bookPageImageLight}
				alt="book-page-image"
				className="block top-0 left-1/2 relative max-w-none h-auto -translate-x-1/2"
			/>
		</div>
	)
}

export default BookPageImage
