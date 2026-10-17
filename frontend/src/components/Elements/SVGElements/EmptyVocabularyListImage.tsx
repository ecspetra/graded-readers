import emptyVocabularyListImageDark from '../../../assets/empty-vocabulary-list-image-dark.svg'
import emptyVocabularyListImageLight from '../../../assets/empty-vocabulary-list-image-light.svg'
import { useThemeContext } from '../../../context/ThemeContext'

interface EmptyVocabularyListImageProps {
	classNames?: string
}

const EmptyVocabularyListImage = ({ classNames = '' }: EmptyVocabularyListImageProps) => {
	const { isLightTheme } = useThemeContext()

	return (
		<img
			src={isLightTheme ? emptyVocabularyListImageLight : emptyVocabularyListImageDark}
			alt="empty-vocabulary-list-image"
			className={classNames}
		/>
	)
}

export default EmptyVocabularyListImage
