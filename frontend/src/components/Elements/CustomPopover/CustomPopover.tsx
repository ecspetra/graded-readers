import * as Popover from '@radix-ui/react-popover'
import type { ReactNode } from 'react'
import { cn } from '../../../lib/cn'

interface CustomPopoverProps {
	trigger: ReactNode
	content: ReactNode
	side?: Popover.PopoverContentProps['side']
	align?: Popover.PopoverContentProps['align']
	sideOffset?: number
	contentClassName?: string
	open?: boolean
	onOpenChange?: (open: boolean) => void
}

const CustomPopover = ({
	trigger,
	content,
	side = 'bottom',
	align = 'center',
	sideOffset = 8,
	contentClassName,
	open,
	onOpenChange,
}: CustomPopoverProps) => (
	<Popover.Root open={open} onOpenChange={onOpenChange}>
		<Popover.Trigger asChild>{trigger}</Popover.Trigger>
		<Popover.Portal>
			<Popover.Content
				side={side}
				align={align}
				sideOffset={sideOffset}
				collisionPadding={8}
				className={cn(
					'z-30 bg-card shadow-card p-3 rounded-lg max-w-[calc(100vw-1rem)] focus:outline-none data-[state=open]:animate-fade-in',
					contentClassName,
				)}
			>
				{content}
				<Popover.Arrow className="fill-card" />
			</Popover.Content>
		</Popover.Portal>
	</Popover.Root>
)

export default CustomPopover
