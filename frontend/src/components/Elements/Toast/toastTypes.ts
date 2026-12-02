export type ToastType = 'success' | 'info' | 'warning' | 'error'

export interface ToastData {
	id: number
	title?: string
	description: string
	type?: ToastType
}

export type ToastInput = Omit<ToastData, 'id'>
