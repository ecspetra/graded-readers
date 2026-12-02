import { cn } from '../../../lib/cn'

interface StatValueProps {
	value: number
	total: number
	className?: string
}

const StatValue = ({ value, total, className }: StatValueProps) => (
	<span className={cn('font-bold text-2xl tabular-nums', className)}>
		{value}
		<span className="font-semibold text-ink-muted text-base"> / {total}</span>
	</span>
)

export default StatValue
