import * as Popover from '@radix-ui/react-popover'
import { useNotifications } from '../../../hooks/useNotifications'
import Button from '../Button/Button'
import EmptyNotificationsImage from '../SVGElements/EmptyNotificationsImage'
import Loader from '../SVGElements/Loader'
import NotificationsIcon from '../SVGElements/NotificationsIcon'
import NotificationItem from './NotificationItem'

const NotificationsPopover = () => {
	const { notifications, unreadCount, isLoading, markRead, markAllRead } = useNotifications()

	return (
		<Popover.Root>
			<Popover.Trigger asChild>
				<Button
					variant="transparent"
					icon={<NotificationsIcon className="size-6" />}
					aria-label={unreadCount ? `Notifications, ${unreadCount} unread` : 'Notifications'}
					className="relative px-0 size-[38px] lg:size-12"
				>
					{unreadCount > 0 && (
						<span className="top-1 right-1 absolute flex justify-center items-center bg-sunset-glow px-1 rounded-full min-w-[18px] h-[18px] font-bold text-on-solid text-xs leading-none pointer-events-none">
							{unreadCount > 99 ? '99+' : unreadCount}
						</span>
					)}
				</Button>
			</Popover.Trigger>
			<Popover.Portal>
				<Popover.Content
					side="bottom"
					align="end"
					sideOffset={12}
					collisionPadding={8}
					className="z-40 rounded-2xl w-80 max-w-[calc(100vw-1rem)] overflow-hidden card data-[state=open]:animate-fade-in"
				>
					<div className="flex justify-between items-center px-4 py-3 border-line border-b">
						<span className="font-bold text-sm">Notifications</span>
						{unreadCount > 0 && (
							<button
								type="button"
								onClick={() => markAllRead()}
								className="hover:opacity-70 font-semibold text-accent text-xs transition-opacity"
							>
								Mark all as read
							</button>
						)}
					</div>
					<div className="max-h-80 overflow-y-auto overscroll-contain">
						{isLoading ? (
							<Loader className="py-8" />
						) : notifications.length === 0 ? (
							<div className="flex flex-col justify-center items-center gap-2 px-4 py-10">
								<EmptyNotificationsImage />
								<p className="font-medium text-ink-muted text-base">No notifications yet</p>
							</div>
						) : (
							<div className="p-2">
								{notifications.map((notification) => (
									<NotificationItem
										key={notification.id}
										notification={notification}
										onRead={markRead}
									/>
								))}
							</div>
						)}
					</div>
				</Popover.Content>
			</Popover.Portal>
		</Popover.Root>
	)
}

export default NotificationsPopover
