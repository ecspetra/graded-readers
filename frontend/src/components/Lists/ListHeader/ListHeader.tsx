import type { ReactNode } from 'react'
import Title from '../../Title/Title'

interface ListHeaderProps {
	title?: string
	icon?: ReactNode
	total?: string
}

const ListHeader = ({ title, icon, total }: ListHeaderProps) => {
	if (!title && !total) return null

	return (
		<div className="flex flex-wrap justify-between items-center gap-2 mb-4">
			{title && (
				<span className="flex items-center gap-2">
					{icon}
					<Title titleType="h5" as="h2">
						{title}
					</Title>
				</span>
			)}
			{total && <span className="font-medium text-ink-muted text-sm">{total}</span>}
		</div>
	)
}

export default ListHeader
