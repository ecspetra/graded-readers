import type { ReactNode } from 'react'
import { cn } from '../../lib/cn'

interface CenteredPageProps {
	children: ReactNode
	className?: string
}

const CenteredPage = ({ children, className }: CenteredPageProps) => (
	<div
		className={cn(
			'relative z-10 flex flex-col flex-1 justify-center items-center self-center py-6 w-full text-center',
			className,
		)}
	>
		{children}
	</div>
)

export default CenteredPage
