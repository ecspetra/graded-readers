import bookPageImageDark from '../../../assets/book-page-image-dark.svg'
import bookPageImageLight from '../../../assets/book-page-image-light.svg'
import { useThemeContext } from '../../../context/ThemeContext'

const BookPageImage = () => {
	const { isLightTheme } = useThemeContext()

	return (
		<div className="top-0 left-1/2 absolute opacity-50 w-screen overflow-hidden -translate-x-1/2">
			<img
				src={isLightTheme ? bookPageImageLight : bookPageImageDark}
				alt="book-page-image"
				className="block top-0 left-1/2 relative max-w-none h-auto -translate-x-1/2"
			/>
		</div>
	)
}

export default BookPageImage
