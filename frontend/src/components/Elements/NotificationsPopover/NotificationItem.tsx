import type { Notification } from '../../../types/notification'
import { formatTimeAgo } from '../../../utils/date'
import { cn } from '../../../lib/cn'
import ConvertBookIcon from '../SVGElements/ConvertBookIcon'
import InfoIconThin from '../SVGElements/InfoIconThin'

interface NotificationItemProps {
	notification: Notification
	onRead: (id: string) => void
}

const NotificationItem = ({ notification, onRead }: NotificationItemProps) => {
	const { id, type, title, message, isRead, createdAt } = notification
	const Icon = type === 'book_ready' ? ConvertBookIcon : InfoIconThin

	return (
		<button
			type="button"
			disabled={isRead}
			onClick={() => onRead(id)}
			className={cn(
				'flex items-start gap-3 px-3 py-3 rounded-xl w-full text-left transition-colors',
				!isRead && 'hover:bg-accent/5',
			)}
		>
			<span className="flex flex-none justify-center items-center bg-accent/10 mt-0.5 rounded-xl size-8">
				<Icon className="size-4" color="var(--accent)" />
			</span>
			<span className="flex-1 min-w-0">
				<span className="flex justify-between items-start gap-2">
					<span className="font-semibold text-sm leading-tight">{title}</span>
					{!isRead && (
						<span className="flex-none bg-accent mt-1 rounded-full size-2">
							<span className="sr-only">Unread</span>
						</span>
					)}
				</span>
				{message && (
					<span className="block mt-0.5 text-ink-muted text-xs leading-snug">{message}</span>
				)}
				<time dateTime={createdAt} className="block mt-1 text-ink-muted text-xs">
					{formatTimeAgo(createdAt)}
				</time>
			</span>
		</button>
	)
}

export default NotificationItem
