import compactEmptyListInProgressLight from '../../../assets/compact-empty-list-in-progress-image-light.svg'

interface CompactEmptyListInProgressImageProps {
	classNames?: string
}

const CompactEmptyListInProgressImage = ({
	classNames = '',
}: CompactEmptyListInProgressImageProps) => {
	return (
		<img
			src={compactEmptyListInProgressLight}
			alt="compact-empty-list-in-progress-image"
			className={`block ${classNames}`}
		/>
	)
}

export default CompactEmptyListInProgressImage
