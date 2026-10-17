import { MOCK_NOTIFICATIONS, demoDelay } from '../mocks/demoData'
import type { Notification } from '../types/notification'

// Бэкенда для уведомлений ещё нет: состояние живёт в памяти вкладки.
let demoNotifications = MOCK_NOTIFICATIONS

export const getNotificationsApi = async (): Promise<Notification[]> => {
	await demoDelay(200)
	return demoNotifications
}

export const markNotificationReadApi = async (id: string): Promise<void> => {
	demoNotifications = demoNotifications.map((n) => (n.id === id ? { ...n, isRead: true } : n))
}

export const markAllNotificationsReadApi = async (): Promise<void> => {
	demoNotifications = demoNotifications.map((n) => ({ ...n, isRead: true }))
}
