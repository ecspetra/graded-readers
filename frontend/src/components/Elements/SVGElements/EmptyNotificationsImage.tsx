import React from 'react'
import {
	default as emptyNotificationsImageDark,
	default as emptyNotificationsImageLight,
} from '../../../assets/empty-notifications-image.svg'
import { useThemeContext } from '../../../context/ThemeContext'

type EmptyNotificationsImageProps = {
	classNames?: string
}

const EmptyNotificationsImage: React.FC<EmptyNotificationsImageProps> = ({ classNames = '' }) => {
	const { isLightTheme } = useThemeContext()

	return (
		<img
			src={isLightTheme ? emptyNotificationsImageLight : emptyNotificationsImageDark}
			alt="empty-notifications-image"
			className={`block ${classNames}`}
		/>
	)
}

export default EmptyNotificationsImage
