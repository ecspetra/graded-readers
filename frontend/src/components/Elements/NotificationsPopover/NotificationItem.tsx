import { type Notification } from '../../../types/notification'
import ConvertBookIcon from '../SVGElements/ConvertBookIcon'
import InfoIconThin from '../SVGElements/InfoIconThin'

const getIcon = (type: Notification['type']) => {
	switch (type) {
		case 'book_ready':
			return <ConvertBookIcon classNames="size-4" color="rgb(var(--color-royal-lilac))" />
		default:
			return <InfoIconThin classNames="size-4" color="rgb(var(--color-royal-lilac))" />
	}
}

const timeAgo = (dateStr: string): string => {
	const diff = Date.now() - new Date(dateStr).getTime()
	const minutes = Math.floor(diff / 60_000)
	if (minutes < 1) return 'just now'
	if (minutes < 60) return `${minutes}m ago`
	const hours = Math.floor(minutes / 60)
	if (hours < 24) return `${hours}h ago`
	return `${Math.floor(hours / 24)}d ago`
}

interface NotificationItemProps {
	notification: Notification
	onRead: (id: string) => void
}

const NotificationItem: React.FC<NotificationItemProps> = ({ notification, onRead }) => {
	const { id, type, title, message, isRead, createdAt } = notification

	return (
		<button
			onClick={() => !isRead && onRead(id)}
			className={`flex items-start gap-3 w-full px-3 py-3 rounded-xl text-left transition-colors hover:bg-[rgba(var(--color-royal-lilac),0.04)] ${
				!isRead ? 'cursor-pointer' : 'cursor-default'
			}`}
		>
			<span className="flex flex-none justify-center items-center bg-[rgba(var(--color-royal-lilac),0.1)] mt-0.5 rounded-xl size-8">
				{getIcon(type)}
			</span>
			<span className="flex-1 min-w-0">
				<span className="flex justify-between items-start gap-2">
					<span className="font-semibold text-sm leading-tight">{title}</span>
					{!isRead && (
						<span className="flex-none bg-[rgb(var(--color-royal-lilac))] mt-1 rounded-full size-2" />
					)}
				</span>
				{message && (
					<span className="block mt-0.5 text-text_secondary_color text-xs leading-snug">
						{message}
					</span>
				)}
				<span className="block mt-1 text-text_secondary_color text-xs">{timeAgo(createdAt)}</span>
			</span>
		</button>
	)
}

export default NotificationItem
