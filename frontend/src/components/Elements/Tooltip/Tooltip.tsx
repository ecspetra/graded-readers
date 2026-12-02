import * as TooltipPrimitive from '@radix-ui/react-tooltip'
import type { ReactNode } from 'react'
import { cn } from '../../../lib/cn'

interface TooltipProps {
	content: ReactNode
	children: ReactNode
	side?: TooltipPrimitive.TooltipContentProps['side']
	align?: TooltipPrimitive.TooltipContentProps['align']
	sideOffset?: number
	className?: string
}

const Tooltip = ({
	content,
	children,
	side = 'top',
	align = 'center',
	sideOffset = 6,
	className,
}: TooltipProps) => (
	<TooltipPrimitive.Root>
		<TooltipPrimitive.Trigger asChild>{children}</TooltipPrimitive.Trigger>
		<TooltipPrimitive.Portal>
			<TooltipPrimitive.Content
				side={side}
				align={align}
				sideOffset={sideOffset}
				collisionPadding={8}
				className={cn(
					'z-50 bg-card shadow-card px-3 py-2 rounded-lg font-medium text-sm data-[state=delayed-open]:animate-fade-in',
					className,
				)}
			>
				{content}
				<TooltipPrimitive.Arrow className="fill-card" />
			</TooltipPrimitive.Content>
		</TooltipPrimitive.Portal>
	</TooltipPrimitive.Root>
)

export default Tooltip
