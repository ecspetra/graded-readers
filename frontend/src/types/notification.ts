export type NotificationType = 'book_ready' | 'system' | 'info'

export interface Notification {
	id: string
	type: NotificationType
	title: string
	message?: string
	isRead: boolean
	createdAt: string
}
