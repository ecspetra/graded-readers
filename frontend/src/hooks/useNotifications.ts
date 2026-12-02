import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
	getNotificationsApi,
	markAllNotificationsReadApi,
	markNotificationReadApi,
} from '../api/notifications'
import { notificationQueryKeys } from '../api/queryKeys'

export const useNotifications = () => {
	const queryClient = useQueryClient()

	const { data: notifications = [], isLoading } = useQuery({
		queryKey: notificationQueryKeys.all,
		queryFn: getNotificationsApi,
	})

	const invalidate = () => queryClient.invalidateQueries({ queryKey: notificationQueryKeys.all })

	const markRead = useMutation({ mutationFn: markNotificationReadApi, onSuccess: invalidate })
	const markAllRead = useMutation({
		mutationFn: markAllNotificationsReadApi,
		onSuccess: invalidate,
	})

	return {
		notifications,
		unreadCount: notifications.filter((notification) => !notification.isRead).length,
		isLoading,
		markRead: markRead.mutate,
		markAllRead: () => markAllRead.mutate(),
	}
}
