import * as DropdownMenu from '@radix-ui/react-dropdown-menu'

export type DropdownItem = {
	key: string | number
	label: React.ReactNode
	onSelect?: () => void
	disabled?: boolean
	itemClassNames?: string
}

interface DropdownProps {
	trigger: React.ReactNode
	items: DropdownItem[]
	sideOffset?: number
	align?: 'start' | 'center' | 'end'
	dropdownClassNames?: string
}

const Dropdown: React.FC<DropdownProps> = ({
	trigger,
	items,
	sideOffset = 4,
	align = 'end',
	dropdownClassNames = '',
}) => {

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
							className={`bg-card hover:bg-subtle w-full font-semibold flex items-center justify-start min-h-11 rounded-lg duration-300 active:brightness-90 cursor-pointer outline-none focus-visible:ring-3 focus-visible:ring-offset-2 focus-visible:ring-accent/50 data-[disabled]:text-ink-muted data-[disabled]:pointer-events-none ${item.itemClassNames}`}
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
