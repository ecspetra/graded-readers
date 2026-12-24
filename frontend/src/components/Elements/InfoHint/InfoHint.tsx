import * as Popover from '@radix-ui/react-popover'
import type { ReactNode } from 'react'
import InfoIconThin from '../SVGElements/InfoIconThin'

interface InfoHintProps {
	label: string
	children: ReactNode
}

// A popover, not a tooltip: tooltips don't open on touch screens
const InfoHint = ({ label, children }: InfoHintProps) => (
	<Popover.Root>
		<Popover.Trigger asChild>
			<button
				type="button"
				aria-label={label}
				className="flex-none -my-1 p-1 rounded-full text-ink-muted hover:text-ink transition-colors duration-200"
			>
				<InfoIconThin className="size-4" />
			</button>
		</Popover.Trigger>
		<Popover.Portal>
			<Popover.Content
				side="top"
				sideOffset={6}
				collisionPadding={8}
				className="z-50 bg-card shadow-card px-3 py-2 rounded-lg max-w-[280px] font-medium text-sm"
			>
				{children}
				<Popover.Arrow className="fill-card" />
			</Popover.Content>
		</Popover.Portal>
	</Popover.Root>
)

export default InfoHint
