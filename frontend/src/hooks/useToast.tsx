import * as Toast from '@radix-ui/react-toast'
import { createContext, type ReactNode, useCallback, useContext, useMemo, useState } from 'react'
import Button from '../components/Elements/Button/Button'
import CloseIcon from '../components/Elements/SVGElements/CloseIcon'
import ErrorIcon from '../components/Elements/SVGElements/ErrorIcon'
import InfoIcon from '../components/Elements/SVGElements/InfoIcon'
import SuccessIcon from '../components/Elements/SVGElements/SuccessIcon'

type ToastType = 'success' | 'info' | 'warning' | 'error'

interface ToastData {
	id: number
	title?: string
	description: string
	type?: ToastType
}

interface ToastContextType {
	show: (toast: Omit<ToastData, 'id'>) => void
}

const ToastContext = createContext<ToastContextType | null>(null)

let idCounter = 0

const ICON_CLASS_NAMES = 'flex-none size-5 mr-2'

const TOAST_ICONS: Record<ToastType, ReactNode> = {
	success: <SuccessIcon color="var(--success)" classNames={ICON_CLASS_NAMES} />,
	info: <InfoIcon color="var(--accent)" classNames={ICON_CLASS_NAMES} />,
	warning: <InfoIcon color="var(--palette-sunset-glow)" classNames={ICON_CLASS_NAMES} />,
	error: <ErrorIcon color="var(--danger)" classNames={ICON_CLASS_NAMES} />,
}

const TOAST_CLASS_NAMES: Record<ToastType, string> = {
	success: 'text-success border-success/15',
	info: 'border-hover',
	warning: 'text-sunset-glow border-sunset-glow/15',
	error: 'text-danger border-danger/15',
}

export const ToastProvider = ({ children }: { children: ReactNode }) => {
	const [toasts, setToasts] = useState<ToastData[]>([])

	const show = useCallback((toast: Omit<ToastData, 'id'>) => {
		setToasts((prev) => [...prev, { ...toast, id: ++idCounter }])
	}, [])

	const remove = (id: number) => {
		setToasts((prev) => prev.filter((t) => t.id !== id))
	}

	const contextValue = useMemo(() => ({ show }), [show])

	return (
		<ToastContext.Provider value={contextValue}>
			<Toast.Provider swipeDirection="right">
				{children}

				{toasts.map(({ id, title, description, type = 'info' }) => (
					<Toast.Root
						key={id}
						duration={4000}
						onOpenChange={(open) => {
							if (!open) remove(id)
						}}
						className={`flex items-start bg-card p-2 rounded-xl border ${TOAST_CLASS_NAMES[type]} card-shadow`}
					>
						<div className="flex items-start p-2">
							{TOAST_ICONS[type]}
							<div className="flex flex-col">
								{title && <Toast.Title className="-mt-[2px] mb-2 font-bold">{title}</Toast.Title>}
								<Toast.Description>{description}</Toast.Description>
							</div>
						</div>

						<Button
							buttonType="transparent"
							buttonSize="small"
							buttonIcon={<CloseIcon color="var(--ink-muted)" classNames="size-5" />}
							classNames="flex-none"
							onClick={() => remove(id)}
						/>
					</Toast.Root>
				))}

				<Toast.Viewport className="right-3 bottom-12 z-30 fixed flex flex-col gap-2 p-4 outline-none w-full max-w-sm" />
			</Toast.Provider>
		</ToastContext.Provider>
	)
}

// eslint-disable-next-line react-refresh/only-export-components
export const useToast = () => {
	const context = useContext(ToastContext)
	if (!context) {
		throw new Error('useToast must be used within ToastProvider')
	}
	return context
}
