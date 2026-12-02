import { useMemo } from 'react'
import type { ToastType } from '../components/Elements/Toast/toastTypes'
import { useToast } from './useToast'

interface ToastPayload {
	title?: string
	description: string
}

type ToastInput = string | ToastPayload

const normalize = (payload: ToastInput): ToastPayload =>
	typeof payload === 'string' ? { description: payload } : payload

export const useToastApi = () => {
	const { show } = useToast()

	return useMemo(() => {
		const notify = (type: ToastType) => (payload: ToastInput) =>
			show({ ...normalize(payload), type })
		return {
			toast: {
				success: notify('success'),
				info: notify('info'),
				warning: notify('warning'),
				error: notify('error'),
			},
		}
	}, [show])
}
