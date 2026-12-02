import * as DropdownMenu from '@radix-ui/react-dropdown-menu'
import type { ReactNode } from 'react'
import { cn } from '../../../lib/cn'

export interface DropdownItem {
	key: string
	label: ReactNode
	onSelect?: () => void
	disabled?: boolean
	className?: string
}

interface DropdownProps {
	trigger: ReactNode
	items: DropdownItem[]
	sideOffset?: number
	align?: DropdownMenu.DropdownMenuContentProps['align']
	className?: string
}

const Dropdown = ({ trigger, items, sideOffset = 8, align = 'end', className }: DropdownProps) => (
	<DropdownMenu.Root modal={false}>
		<DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
		<DropdownMenu.Portal>
			<DropdownMenu.Content
				sideOffset={sideOffset}
				align={align}
				collisionPadding={8}
				className={cn(
					'z-40 p-2 min-w-[150px] max-w-[calc(100vw-1rem)] card data-[state=open]:animate-fade-in',
					className,
				)}
			>
				{items.map((item) => (
					<DropdownMenu.Item
						key={item.key}
						disabled={item.disabled}
						onSelect={item.onSelect}
						className={cn(
							'flex justify-start items-center bg-card data-[highlighted]:bg-subtle active:brightness-90 rounded-lg w-full min-h-11 font-semibold transition-colors duration-300 cursor-pointer data-[disabled]:pointer-events-none data-[disabled]:text-ink-muted outline-none',
							item.className,
						)}
					>
						{item.label}
					</DropdownMenu.Item>
				))}
			</DropdownMenu.Content>
		</DropdownMenu.Portal>
	</DropdownMenu.Root>
)

export default Dropdown
