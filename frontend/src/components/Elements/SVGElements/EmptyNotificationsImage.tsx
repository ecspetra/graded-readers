import emptyNotificationsImageLight from '../../../assets/empty-notifications-image.svg'

interface EmptyNotificationsImageProps {
	classNames?: string
}

const EmptyNotificationsImage = ({ classNames = '' }: EmptyNotificationsImageProps) => {
	return (
		<img
			src={emptyNotificationsImageLight}
			alt="empty-notifications-image"
			className={`block ${classNames}`}
		/>
	)
}

export default EmptyNotificationsImage
