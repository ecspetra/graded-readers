import * as Toast from '@radix-ui/react-toast'
import { createContext, type ReactNode, useCallback, useContext, useState } from 'react'
import Button from '../components/Elements/Button/Button'
import CloseIcon from '../components/Elements/SVGElements/CloseIcon'
import ErrorIcon from '../components/Elements/SVGElements/ErrorIcon'
import InfoIcon from '../components/Elements/SVGElements/InfoIcon'
import SuccessIcon from '../components/Elements/SVGElements/SuccessIcon'

type ToastType = 'success' | 'info' | 'warning' | 'error'

type ToastData = {
	id: number
	title?: string
	description: string
	type?: ToastType
}

type ToastContextType = {
	show: (toast: Omit<ToastData, 'id'>) => void
}

const ToastContext = createContext<ToastContextType | null>(null)

let idCounter = 0

export const ToastProvider = ({ children }: { children: ReactNode }) => {
	const [toasts, setToasts] = useState<ToastData[]>([])

	const show = useCallback((toast: Omit<ToastData, 'id'>) => {
		setToasts((prev) => [...prev, { ...toast, id: ++idCounter }])
	}, [])

	const remove = (id: number) => {
		setToasts((prev) => prev.filter((t) => t.id !== id))
	}
	console.log(toasts)

	const getToastIcon = (variant: ToastType) => {
		switch (variant) {
			case 'success':
				return <SuccessIcon color="rgb(var(--color-green))" classNames="flex-none size-5 mr-2" />
			case 'info':
				return <InfoIcon color="rgb(var(--color-royal-lilac))" classNames="flex-none size-5 mr-2" />
			case 'warning':
				return <InfoIcon color="rgb(var(--color-sunset-glow))" classNames="flex-none size-5 mr-2" />
			case 'error':
				return <ErrorIcon color="rgb(var(--color-blush-pink))" classNames="flex-none size-5 mr-2" />
			default:
				return ''
		}
	}

	const getToastClassNames = (type: ToastType) => {
		switch (type) {
			case 'success':
				return 'text-color_green border-[rgba(var(--color-green),0.15)]'
			case 'info':
				return 'border-[rgba(var(--color-lavender-gray),1)]'
			case 'warning':
				return 'text-sunset_glow border-[rgba(var(--color-sunset-glow),0.15)]'
			case 'error':
				return 'text-blush_pink border-[rgba(var(--color-blush-pink),0.15)]'
		}
	}

	return (
		<ToastContext.Provider value={{ show }}>
			<Toast.Provider swipeDirection="right">
				{children}

				{toasts.map(({ id, title, description, type }) => (
					<Toast.Root
						key={id}
						duration={4000}
						onOpenChange={(open) => {
							if (!open) remove(id)
						}}
						className={`flex items-start bg-white p-2 rounded-xl border ${getToastClassNames(type ?? 'info')} card-shadow`}
					>
						<div className="flex justify-start items-start p-2">
							{getToastIcon(type ?? 'info')}
							<div className="flex flex-col">
								{title && <Toast.Title className="-mt-[2px] mb-2 font-bold">{title}</Toast.Title>}
								<Toast.Description>{description}</Toast.Description>
							</div>
						</div>

						<Button
							buttonType="transparent"
							buttonSize="small"
							buttonIcon={<CloseIcon color="rgb(var(--color-slate-blue))" classNames="size-5" />}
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

// eslint-disable-next-line react-refresh/only-export-components -- хук живёт рядом со своим провайдером
export const useToast = () => {
	const context = useContext(ToastContext)
	if (!context) {
		throw new Error('useToast must be used within ToastProvider')
	}
	return context
}
