import { cn } from '../../../lib/cn'
import emptyNotificationsImageLight from '../../../assets/empty-notifications-image.svg'

interface EmptyNotificationsImageProps {
	className?: string
}

const EmptyNotificationsImage = ({ className = '' }: EmptyNotificationsImageProps) => {
	return (
		<img
			src={emptyNotificationsImageLight}
			alt="empty-notifications-image"
			className={cn('block', className)}
		/>
	)
}

export default EmptyNotificationsImage
