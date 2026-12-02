import type { ReactNode } from 'react'
import { cn } from '../../../lib/cn'

interface FieldLabelProps {
	children: ReactNode
	htmlFor?: string
	id?: string
	icon?: ReactNode
	className?: string
}

const FieldLabel = ({ children, htmlFor, id, icon, className }: FieldLabelProps) => (
	<label
		htmlFor={htmlFor}
		id={id}
		className={cn('flex items-center gap-2 mb-1 w-full font-semibold text-ink-muted', className)}
	>
		{icon}
		{children}
	</label>
)

export default FieldLabel
