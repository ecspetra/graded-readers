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
				return <SuccessIcon color="var(--success)" classNames="size-5 mr-2" />
			case 'info':
				return <InfoIcon color="var(--accent)" classNames="size-5 mr-2" />
			case 'warning':
				return <InfoIcon color="var(--palette-sunset-glow)" classNames="size-5 mr-2" />
			case 'error':
				return <ErrorIcon color="var(--danger)" classNames="size-5 mr-2" />
		}
	}

	const getMessageClassNames = () => {
		switch (type) {
			case 'success':
				return 'bg-success/10 text-success border-success/10'
			case 'info':
				return 'bg-hover border-hover'
			case 'warning':
				return 'bg-sunset-glow/10 text-sunset-glow border-sunset-glow/10'
			case 'error':
				return 'bg-danger/10 text-danger border-danger/10'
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
