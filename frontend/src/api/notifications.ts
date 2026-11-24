import type { Notification } from '../types/notification'

export const getNotificationsApi = (): Promise<Notification[]> => Promise.resolve([])

export const markNotificationReadApi = (_id: string): Promise<void> => Promise.resolve()

export const markAllNotificationsReadApi = (): Promise<void> => Promise.resolve()
