import type { ReactNode } from 'react'
import ErrorIcon from '../SVGElements/ErrorIcon'
import InfoIcon from '../SVGElements/InfoIcon'
import SuccessIcon from '../SVGElements/SuccessIcon'

interface FormMessageProps {
	type: 'success' | 'info' | 'warning' | 'error'
	message: ReactNode
	classNames?: string
}

const FormMessage: React.FC<FormMessageProps> = ({ type, message, classNames = '' }) => {
	const getMessageIcon = () => {
		switch (type) {
			case 'success':
				return <SuccessIcon color="rgb(var(--color-green))" classNames="size-5 mr-2" />
			case 'info':
				return <InfoIcon color="rgb(var(--color-royal-lilac))" classNames="size-5 mr-2" />
			case 'warning':
				return <InfoIcon color="rgb(var(--color-sunset-glow))" classNames="size-5 mr-2" />
			case 'error':
				return <ErrorIcon color="rgb(var(--color-blush-pink))" classNames="size-5 mr-2" />
		}
	}

	const getMessageClassNames = () => {
		switch (type) {
			case 'success':
				return 'bg-[rgba(var(--color-green),0.1)] text-color_green border-[rgba(var(--color-green),0.1)]'
			case 'info':
				return 'bg-[rgba(var(--color-lavender-gray),1)] border-[rgba(var(--color-lavender-gray),1)]'
			case 'warning':
				return 'bg-[rgba(var(--color-sunset-glow),0.1)] text-sunset_glow border-[rgba(var(--color-sunset-glow),0.1)]'
			case 'error':
				return 'bg-[rgba(var(--color-blush-pink),0.1)] text-blush_pink border-[rgba(var(--color-blush-pink),0.1)]'
		}
	}

	const renderMessage = Array.isArray(message) ? (
		<ul className="font-semibold text-sm">
			{message.map((err, idx) => (
				<li key={idx}>{err}</li>
			))}
		</ul>
	) : (
		<span className="inline-flex font-semibold text-sm">{message}</span>
	)

	return (
		<div
			className={`flex items-start justify-start rounded-lg p-3 border ${getMessageClassNames()} ${classNames}`}
		>
			<span>{getMessageIcon()}</span>
			{renderMessage}
		</div>
	)
}

export default FormMessage
