import readingProgressImageLight from '../../../assets/reading-progress-image-light.svg'
import { useThemeContext } from '../../../context/ThemeContext'

const ReadingProgressImage = () => {
	const { isLightTheme } = useThemeContext()

	return (
		<img
			src={isLightTheme ? readingProgressImageLight : readingProgressImageLight}
			alt="reading-progress-image"
			className="block"
			width={112}
		/>
	)
}

export default ReadingProgressImage
