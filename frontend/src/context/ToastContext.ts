import { createContext } from 'react'
import type { ToastInput } from '../components/Elements/Toast/toastTypes'

export interface ToastContextValue {
	show: (toast: ToastInput) => void
}

export const ToastContext = createContext<ToastContextValue | null>(null)
