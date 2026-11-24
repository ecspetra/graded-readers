import emptyBooksListImageLight from '../../../assets/empty-books-list-image-light.svg'

interface EmptyBooksListImageProps {
	classNames?: string
}

const EmptyBooksListImage = ({ classNames = '' }: EmptyBooksListImageProps) => {
	return (
		<img
			src={emptyBooksListImageLight}
			alt="empty-books-list-image"
			className={`block ${classNames}`}
		/>
	)
}

export default EmptyBooksListImage
