import type { ElementType, ReactNode } from 'react'
import { cn } from '../../../lib/cn'

interface OverlineProps {
	children: ReactNode
	as?: ElementType
	className?: string
}

const Overline = ({ children, as: Component = 'span', className }: OverlineProps) => (
	<Component
		className={cn(
			'block font-extrabold text-ink-muted text-xs uppercase tracking-wider',
			className,
		)}
	>
		{children}
	</Component>
)

export default Overline
