import emptyVocabularyListImageLight from '../../../assets/empty-vocabulary-list-image-light.svg'

interface EmptyVocabularyListImageProps {
	classNames?: string
}

const EmptyVocabularyListImage = ({ classNames = '' }: EmptyVocabularyListImageProps) => {

	return (
		<img
			src={emptyVocabularyListImageLight}
			alt="empty-vocabulary-list-image"
			className={classNames}
		/>
	)
}

export default EmptyVocabularyListImage
