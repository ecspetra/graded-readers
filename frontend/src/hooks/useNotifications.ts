import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import {
	getNotificationsApi,
	markAllNotificationsReadApi,
	markNotificationReadApi,
} from '../api/notifications'

export const useNotifications = () => {
	const queryClient = useQueryClient()

	const { data: notifications = [], isLoading } = useQuery({
		queryKey: ['notifications'],
		queryFn: getNotificationsApi,
	})

	const unreadCount = notifications.filter((n) => !n.isRead).length

	const markRead = useMutation({
		mutationFn: markNotificationReadApi,
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
	})

	const markAllRead = useMutation({
		mutationFn: markAllNotificationsReadApi,
		onSuccess: () => queryClient.invalidateQueries({ queryKey: ['notifications'] }),
	})

	return {
		notifications,
		unreadCount,
		isLoading,
		markRead: markRead.mutate,
		markAllRead: markAllRead.mutate,
	}
}
