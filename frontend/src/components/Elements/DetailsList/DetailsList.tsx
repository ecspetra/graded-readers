import type { ComponentType } from 'react'
import { cn } from '../../../lib/cn'
import type { IconProps } from '../SVGElements/types'

export interface DetailsItem {
	label: string
	value: string
	Icon: ComponentType<IconProps>
}

interface DetailsListProps {
	items: DetailsItem[]
	variant?: 'rows' | 'columns'
	className?: string
}

const DetailsList = ({ items, variant = 'rows', className }: DetailsListProps) => {
	if (variant === 'columns') {
		return (
			<dl
				className={cn(
					'gap-4 grid grid-cols-1 min-[400px]:grid-cols-2 bg-subtle/50 p-4 sm:p-6 border border-line rounded-xl w-full',
					className,
				)}
			>
				{items.map(({ label, value, Icon }) => (
					<div key={label} className="min-w-0">
						<dt className="flex items-center gap-2 mb-1 font-bold text-ink-muted text-sm">
							<Icon className="flex-none size-5" />
							{label}
						</dt>
						<dd className="font-bold break-words">{value}</dd>
					</div>
				))}
			</dl>
		)
	}

	return (
		<dl className={cn('px-4 border border-line rounded-xl divide-y divide-line', className)}>
			{items.map(({ label, value, Icon }) => (
				<div key={label} className="flex justify-between items-center gap-4 py-4 font-bold">
					<dt className="flex flex-none items-center gap-2 text-ink-muted">
						<Icon className="size-5" />
						<span className="text-sm">{label}</span>
					</dt>
					<dd className="min-w-0 text-right break-all">{value}</dd>
				</div>
			))}
		</dl>
	)
}

export default DetailsList
