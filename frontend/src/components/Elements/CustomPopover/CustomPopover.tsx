import * as Popover from '@radix-ui/react-popover'
import { type ReactNode } from 'react'

interface PopoverProps {
	trigger: ReactNode
	content: ReactNode
	side?: 'top' | 'right' | 'bottom' | 'left'
	align?: 'start' | 'center' | 'end'
	sideOffset?: number
	contentClassName?: string
}

const CustomPopover: React.FC<PopoverProps> = ({
	trigger,
	content,
	side = 'bottom',
	align = 'center',
	sideOffset = 8,
	contentClassName = '',
}) => {
	return (
		<Popover.Root>
			<Popover.Trigger asChild>{trigger}</Popover.Trigger>

			<Popover.Portal>
				<Popover.Content
					side={side}
					align={align}
					sideOffset={sideOffset}
					className={`z-30 rounded-lg bg-white p-3 card-shadow 
            focus:outline-none 
            data-[state=open]:animate-fadeIn
            ${contentClassName}`}
				>
					{content}

					<Popover.Arrow className="fill-white" />
				</Popover.Content>
			</Popover.Portal>
		</Popover.Root>
	)
}

export default CustomPopover
