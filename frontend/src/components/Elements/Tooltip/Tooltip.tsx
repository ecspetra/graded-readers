import * as TooltipPrimitive from '@radix-ui/react-tooltip'
import type { ReactNode } from 'react'

interface TooltipProps {
	content: ReactNode
	children: ReactNode
	side?: 'top' | 'right' | 'bottom' | 'left'
	align?: 'start' | 'center' | 'end'
	sideOffset?: number
	delayDuration?: number
	className?: string
}

const Tooltip = ({
	content,
	children,
	side = 'top',
	align = 'center',
	sideOffset = 6,
	delayDuration = 200,
	className = '',
}: TooltipProps) => {
	return (
		<TooltipPrimitive.Provider delayDuration={delayDuration}>
			<TooltipPrimitive.Root>
				<TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>

				<TooltipPrimitive.Portal>
					<TooltipPrimitive.Content
						side={side}
						align={align}
						sideOffset={sideOffset}
						className={`bg-card z-20 rounded-lg px-3 py-2 text-sm card-shadow font-medium
              animate-in fade-in zoom-in-95
              data-[state=closed]:animate-out data-[state=closed]:fade-out
              ${className}`}
					>
						{content}

						<TooltipPrimitive.Arrow
							className={`fill-card`}
						/>
					</TooltipPrimitive.Content>
				</TooltipPrimitive.Portal>
			</TooltipPrimitive.Root>
		</TooltipPrimitive.Provider>
	)
}

export default Tooltip
