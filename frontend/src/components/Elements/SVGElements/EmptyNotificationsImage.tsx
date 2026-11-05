import React from 'react'
import emptyNotificationsImageLight from '../../../assets/empty-notifications-image.svg'

type EmptyNotificationsImageProps = {
	classNames?: string
}

const EmptyNotificationsImage: React.FC<EmptyNotificationsImageProps> = ({ classNames = '' }) => {

	return (
		<img
			src={emptyNotificationsImageLight}
			alt="empty-notifications-image"
			className={`block ${classNames}`}
		/>
	)
}

export default EmptyNotificationsImage
