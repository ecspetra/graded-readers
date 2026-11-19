import { useToast } from '../hooks/useToast'

interface ToastPayload {
	title?: string
	description: string
}

export const useToastApi = () => {
	const { show } = useToast()

	const normalize = (payload: string | ToastPayload): ToastPayload =>
		typeof payload === 'string' ? { description: payload } : payload

	return {
		toast: {
			success: (payload: string | ToastPayload) => show({ ...normalize(payload), type: 'success' }),

			info: (payload: string | ToastPayload) => show({ ...normalize(payload), type: 'info' }),

			warning: (payload: string | ToastPayload) => show({ ...normalize(payload), type: 'warning' }),

			error: (payload: string | ToastPayload) => show({ ...normalize(payload), type: 'error' }),
		},
	}
}
