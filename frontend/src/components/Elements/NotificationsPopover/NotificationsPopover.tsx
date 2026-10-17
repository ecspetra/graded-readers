import * as Popover from '@radix-ui/react-popover'
import { useThemeContext } from '../../../context/ThemeContext'
import { useNotifications } from '../../../hooks/useNotifications'
import Button from '../Button/Button'
import EmptyNotificationsImage from '../SVGElements/EmptyNotificationsImage'
import NotificationsIcon from '../SVGElements/NotificationsIcon'
import NotificationItem from './NotificationItem'

const NotificationsPopover = () => {
	const { isLightTheme } = useThemeContext()
	const { notifications, unreadCount, isLoading, markRead, markAllRead } = useNotifications()

	return (
		<Popover.Root>
			<Popover.Trigger asChild>
				<span className="inline-flex relative">
					<Button
						buttonType="transparent"
						buttonSize="regular"
						buttonIcon={<NotificationsIcon classNames="size-6" />}
					/>
					{unreadCount === 0 && (
						<span className="top-1 right-1 z-30 absolute flex justify-center items-center bg-[rgb(var(--color-sunset-glow))] px-1 rounded-full min-w-[18px] h-[18px] font-bold text-white text-xs leading-none pointer-events-none">
							{unreadCount > 99 ? '99+' : 2}
						</span>
					)}
				</span>
			</Popover.Trigger>

			<Popover.Portal>
				<Popover.Content
					side="bottom"
					align="end"
					sideOffset={8}
					className={`z-30 w-80 mt-4 rounded-2xl card overflow-hidden
						data-[state=open]:animate-fadeIn`}
				>
					<div
						className={`flex justify-between items-center px-4 py-3 border-b ${isLightTheme ? 'border-mist_gray' : 'border-iron_gray'}`}
					>
						<span className="font-bold text-sm">Notifications</span>
						{unreadCount > 0 && (
							<button
								onClick={() => markAllRead()}
								className="hover:opacity-70 font-semibold text-[rgb(var(--color-royal-lilac))] text-xs transition-opacity"
							>
								Mark all as read
							</button>
						)}
					</div>

					<div className="max-h-80 overflow-y-auto">
						{isLoading ? (
							<div className="flex justify-center items-center py-8">
								<span className="text-text_secondary_color text-sm">Loading...</span>
							</div>
						) : notifications.length === 0 ? (
							<div className="flex flex-col justify-center items-center gap-2 px-4 py-10">
								<EmptyNotificationsImage />
								<p className="font-medium text-text_secondary_color text-base">
									No notifications yet
								</p>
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
