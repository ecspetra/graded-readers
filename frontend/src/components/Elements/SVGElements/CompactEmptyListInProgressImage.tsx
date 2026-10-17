import React from 'react'
import compactEmptyListInProgressImageDark from '../../../assets/compact-empty-list-in-progress-image-dark.svg'
import compactEmptyListInProgressLight from '../../../assets/compact-empty-list-in-progress-image-light.svg'
import { useThemeContext } from '../../../context/ThemeContext'

type CompactEmptyListInProgressImageProps = {
	classNames?: string
}

const CompactEmptyListInProgressImage: React.FC<CompactEmptyListInProgressImageProps> = ({
	classNames = '',
}) => {
	const { isLightTheme } = useThemeContext()

	return (
		<img
			src={isLightTheme ? compactEmptyListInProgressLight : compactEmptyListInProgressImageDark}
			alt="compact-empty-list-in-progress-image"
			className={`block ${classNames}`}
		/>
	)
}

export default CompactEmptyListInProgressImage
