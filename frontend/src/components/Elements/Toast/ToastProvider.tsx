import * as Toast from '@radix-ui/react-toast'
import { type ReactNode, useCallback, useMemo, useRef, useState } from 'react'
import { ToastContext } from '../../../context/ToastContext'
import { cn } from '../../../lib/cn'
import Button from '../Button/Button'
import StatusIcon from '../StatusIcon/StatusIcon'
import CloseIcon from '../SVGElements/CloseIcon'
import type { ToastData, ToastInput, ToastType } from './toastTypes'

const TOAST_DURATION_MS = 4000

const TOAST_CLASS_NAMES: Record<ToastType, string> = {
	success: 'text-success border-success/15',
	info: 'border-hover',
	warning: 'text-sunset-glow border-sunset-glow/15',
	error: 'text-danger border-danger/15',
}

const ToastProvider = ({ children }: { children: ReactNode }) => {
	const [toasts, setToasts] = useState<ToastData[]>([])
	const nextIdRef = useRef(0)

	const show = useCallback((toast: ToastInput) => {
		nextIdRef.current += 1
		const id = nextIdRef.current
		setToasts((prev) => [...prev, { ...toast, id }])
	}, [])

	const remove = (id: number) => setToasts((prev) => prev.filter((toast) => toast.id !== id))

	const contextValue = useMemo(() => ({ show }), [show])

	return (
		<ToastContext.Provider value={contextValue}>
			<Toast.Provider swipeDirection="right" duration={TOAST_DURATION_MS}>
				{children}
				{toasts.map(({ id, title, description, type = 'info' }) => (
					<Toast.Root
						key={id}
						type={type === 'error' ? 'foreground' : 'background'}
						onOpenChange={(open) => {
							if (!open) remove(id)
						}}
						className={cn(
							'flex items-start bg-card shadow-card p-2 border rounded-xl data-[state=open]:animate-fade-in',
							TOAST_CLASS_NAMES[type],
						)}
					>
						<div className="flex flex-1 items-start gap-2 p-2 min-w-0">
							<StatusIcon type={type} />
							<div className="flex flex-col min-w-0 break-words">
								{title && <Toast.Title className="-mt-0.5 mb-2 font-bold">{title}</Toast.Title>}
								<Toast.Description>{description}</Toast.Description>
							</div>
						</div>
						<Toast.Close asChild>
							<Button
								variant="transparent"
								size="small"
								icon={<CloseIcon color="var(--ink-muted)" />}
								className="flex-none"
								aria-label="Close notification"
							/>
						</Toast.Close>
					</Toast.Root>
				))}
				<Toast.Viewport className="right-0 bottom-0 z-[60] fixed flex flex-col gap-2 p-3 sm:p-4 pb-[max(0.75rem,env(safe-area-inset-bottom))] w-full sm:max-w-sm outline-none" />
			</Toast.Provider>
		</ToastContext.Provider>
	)
}

export default ToastProvider
