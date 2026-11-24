import * as RovingFocus from '@radix-ui/react-roving-focus'
import { useState } from 'react'
import type { SubmitEvent } from 'react'
import Button from '../Button/Button'
import CustomPopover from '../CustomPopover/CustomPopover'
import ChevronIcon from '../SVGElements/ChevronIcon'

interface PaginationProps {
	current: number
	total: number
	onChange: (page: number) => void
}

const Pagination = ({ current, total, onChange }: PaginationProps) => {
	const isFirst = current === 1
	const isLast = current === total
	const [jumpValue, setJumpValue] = useState(String(current))

	const handleJumpSubmit = (e: SubmitEvent<HTMLFormElement>) => {
		e.preventDefault()
		const page = Number(jumpValue)
		if (Number.isInteger(page) && page >= 1 && page <= total) {
			onChange(page)
		}
	}

	return (
		<RovingFocus.Root
			orientation="horizontal"
			loop
			className="flex flex-wrap justify-center items-center gap-2 sm:gap-4 mt-auto"
		>
			<RovingFocus.Item asChild>
				<Button
					buttonType="default"
					buttonIcon={<ChevronIcon classNames="rotate-90 mr-1" />}
					isDisabled={isFirst}
					onClick={() => onChange(current - 1)}
				/>
			</RovingFocus.Item>

			<CustomPopover
				side="top"
				trigger={
					<button
						type="button"
						onClick={() => setJumpValue(String(current))}
						className="text-ink-muted hover:text-accent text-sm transition-colors"
					>
						{current} / {total}
					</button>
				}
				content={
					<form onSubmit={handleJumpSubmit} className="hidden sm:flex items-center gap-2">
						<span className="text-ink-muted text-xs">Go to page</span>
						<input
							type="number"
							min={1}
							max={total}
							value={jumpValue}
							onChange={(e) => setJumpValue(e.target.value)}
							autoFocus
							className={`w-14 h-9 px-2 rounded-lg border text-sm text-center bg-card border-line-strong`}
						/>
					</form>
				}
			/>

			<RovingFocus.Item asChild>
				<Button
					buttonType="default"
					buttonIcon={<ChevronIcon classNames="-rotate-90 ml-1" />}
					isDisabled={isLast}
					onClick={() => onChange(current + 1)}
				/>
			</RovingFocus.Item>
		</RovingFocus.Root>
	)
}

export default Pagination
