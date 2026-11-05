import React from 'react'
import compactEmptyListInProgressLight from '../../../assets/compact-empty-list-in-progress-image-light.svg'

type CompactEmptyListInProgressImageProps = {
	classNames?: string
}

const CompactEmptyListInProgressImage: React.FC<CompactEmptyListInProgressImageProps> = ({
	classNames = '',
}) => {

	return (
		<img
			src={compactEmptyListInProgressLight}
			alt="compact-empty-list-in-progress-image"
			className={`block ${classNames}`}
		/>
	)
}

export default CompactEmptyListInProgressImage
