import type { Notification } from '../types/notification'

// Эндпоинтов для уведомлений на бэкенде пока нет
export const getNotificationsApi = async (): Promise<Notification[]> => []

export const markNotificationReadApi = async (id: string): Promise<void> => {
	void id
}

export const markAllNotificationsReadApi = async (): Promise<void> => {}
