import emptyVocabularyListImageLight from '../../../assets/empty-vocabulary-list-image-light.svg'

interface EmptyVocabularyListImageProps {
	className?: string
}

const EmptyVocabularyListImage = ({ className = '' }: EmptyVocabularyListImageProps) => {
	return (
		<img
			src={emptyVocabularyListImageLight}
			alt="empty-vocabulary-list-image"
			className={className}
		/>
	)
}

export default EmptyVocabularyListImage
