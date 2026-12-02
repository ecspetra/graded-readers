import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

interface PanelCardProps {
	header: ReactNode
	children: ReactNode
	className?: string
}

const PanelCard = ({ header, children, className }: PanelCardProps) => (
	<section className={cn('bg-card shadow-panel border border-line rounded-3xl w-full', className)}>
		<div className="flex items-center gap-4 bg-subtle/50 p-4 sm:p-6 border-line border-b rounded-t-3xl">
			{header}
		</div>
		<div className="p-4 sm:p-6">{children}</div>
	</section>
)

export default PanelCard
