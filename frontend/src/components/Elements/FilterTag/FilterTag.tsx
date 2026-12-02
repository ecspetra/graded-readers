import CloseIcon from '../SVGElements/CloseIcon'

interface FilterTagProps {
	label: string
	onRemove: () => void
}

const FilterTag = ({ label, onRemove }: FilterTagProps) => (
	<button
		type="button"
		onClick={onRemove}
		aria-label={`Remove filter: ${label}`}
		className="group flex items-center gap-1 bg-slate-blue/10 py-1 pr-1 pl-2 border border-slate-blue/15 rounded-md font-semibold text-ink-muted text-sm leading-4 break-all"
	>
		{label}
		<CloseIcon className="flex-none opacity-50 group-hover:opacity-100 size-4 transition-opacity duration-300" />
	</button>
)

export default FilterTag
