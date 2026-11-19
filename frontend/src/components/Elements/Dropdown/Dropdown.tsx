import type { ReactNode } from 'react'
import * as DropdownMenu from '@radix-ui/react-dropdown-menu'

export interface DropdownItem {
	key: string | number
	label: ReactNode
	onSelect?: () => void
	disabled?: boolean
	itemClassNames?: string
}

interface DropdownProps {
	trigger: ReactNode
	items: DropdownItem[]
	sideOffset?: number
	align?: 'start' | 'center' | 'end'
	dropdownClassNames?: string
}

const Dropdown = ({
	trigger,
	items,
	sideOffset = 4,
	align = 'end',
	dropdownClassNames = '',
}: DropdownProps) => {
	return (
		<DropdownMenu.Root modal={false}>
			<DropdownMenu.Trigger asChild>{trigger}</DropdownMenu.Trigger>
			<DropdownMenu.Portal>
				<DropdownMenu.Content
					sideOffset={sideOffset}
					align={align}
					className={`card p-2 min-w-[150px] z-20 mt-1 ${dropdownClassNames}`}
				>
					{items.map((item) => (
						<DropdownMenu.Item
							key={item.key}
							disabled={item.disabled}
							onSelect={item.onSelect}
							onPointerMove={(e) => e.preventDefault()}
							className={`bg-card hover:bg-subtle w-full font-semibold flex items-center justify-start min-h-11 rounded-lg duration-300 active:brightness-90 cursor-pointer outline-offset-[-2px] data-[disabled]:text-ink-muted data-[disabled]:pointer-events-none ${item.itemClassNames}`}
						>
							{item.label}
						</DropdownMenu.Item>
					))}
				</DropdownMenu.Content>
			</DropdownMenu.Portal>
		</DropdownMenu.Root>
	)
}

export default Dropdown
