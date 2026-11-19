import React, { type ReactNode } from 'react'
import CloseIcon from '../SVGElements/CloseIcon'

interface FilterTagProps {
	children: ReactNode
	onRemove: () => void
	// Подпись для скринридера: «Remove filter: Spanish»
	label: string
}

// Выбранный фильтр над списком: клик убирает фильтр
const FilterTag: React.FC<FilterTagProps> = ({ children, onRemove, label }) => (
	<button
		type="button"
		onClick={onRemove}
		aria-label={`Remove filter: ${label}`}
		className="group flex items-center gap-1 bg-slate-blue/10 py-1 pr-1 pl-2 border border-slate-blue/13 rounded-md font-semibold text-ink-muted text-sm leading-[16px] break-all cursor-pointer"
	>
		{children}
		<CloseIcon classNames="flex-none size-4 opacity-50 group-hover:opacity-100 duration-300" />
	</button>
)

export default FilterTag
