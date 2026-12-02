import { type SubmitEvent, useState } from 'react'
import Button from '../Button/Button'
import CustomPopover from '../CustomPopover/CustomPopover'
import ChevronIcon from '../SVGElements/ChevronIcon'

interface PaginationProps {
	current: number
	total: number
	onChange: (page: number) => void
}

const Pagination = ({ current, total, onChange }: PaginationProps) => {
	const [isJumpOpen, setIsJumpOpen] = useState(false)
	const [jumpValue, setJumpValue] = useState(String(current))

	const handleJumpOpenChange = (open: boolean) => {
		setIsJumpOpen(open)
		if (open) setJumpValue(String(current))
	}

	const handleJumpSubmit = (event: SubmitEvent<HTMLFormElement>) => {
		event.preventDefault()
		const page = Number(jumpValue)
		if (Number.isInteger(page) && page >= 1 && page <= total) {
			onChange(page)
			setIsJumpOpen(false)
		}
	}

	return (
		<nav
			aria-label="Pagination"
			className="flex justify-center items-center gap-3 sm:gap-4 mt-auto"
		>
			<Button
				variant="default"
				icon={<ChevronIcon className="mr-0.5 rotate-90" />}
				disabled={current <= 1}
				onClick={() => onChange(current - 1)}
				aria-label="Previous page"
			/>
			<CustomPopover
				side="top"
				open={isJumpOpen}
				onOpenChange={handleJumpOpenChange}
				trigger={
					<button
						type="button"
						aria-label={`Page ${current} of ${total}. Go to page`}
						className="px-3 py-2 rounded-lg min-w-20 text-ink-muted hover:text-accent text-sm tabular-nums transition-colors"
					>
						{current} / {total}
					</button>
				}
				content={
					<form onSubmit={handleJumpSubmit} className="flex items-center gap-2">
						<label htmlFor="pagination-jump" className="text-ink-muted text-xs whitespace-nowrap">
							Go to page
						</label>
						<input
							id="pagination-jump"
							type="number"
							inputMode="numeric"
							min={1}
							max={total}
							value={jumpValue}
							onChange={(event) => setJumpValue(event.target.value)}
							autoFocus
							className="bg-card px-2 border border-line-strong rounded-lg w-16 h-10 text-base sm:text-sm text-center"
						/>
						<Button variant="default" size="small" type="submit">
							Go
						</Button>
					</form>
				}
			/>
			<Button
				variant="default"
				icon={<ChevronIcon className="ml-0.5 -rotate-90" />}
				disabled={current >= total}
				onClick={() => onChange(current + 1)}
				aria-label="Next page"
			/>
		</nav>
	)
}

export default Pagination
