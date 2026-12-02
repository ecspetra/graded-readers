import type { ReactNode } from 'react'
import { cn } from '../../../lib/cn'
import StatusIcon, { type StatusType } from '../StatusIcon/StatusIcon'

interface FormMessageProps {
	type: StatusType
	message: ReactNode | string[]
	className?: string
}

const MESSAGE_CLASS_NAMES: Record<StatusType, string> = {
	success: 'bg-success/10 text-success border-success/10',
	info: 'bg-hover border-hover',
	warning: 'bg-sunset-glow/10 text-sunset-glow border-sunset-glow/10',
	error: 'bg-danger/10 text-danger border-danger/10',
}

const FormMessage = ({ type, message, className }: FormMessageProps) => (
	<div
		role={type === 'error' ? 'alert' : 'status'}
		className={cn(
			'flex items-start gap-2 p-3 border rounded-lg font-semibold text-sm',
			MESSAGE_CLASS_NAMES[type],
			className,
		)}
	>
		<StatusIcon type={type} />
		{Array.isArray(message) ? (
			<ul className="min-w-0">
				{message.map((item, index) => (
					<li key={index}>{item}</li>
				))}
			</ul>
		) : (
			<span className="min-w-0">{message}</span>
		)}
	</div>
)

export default FormMessage
