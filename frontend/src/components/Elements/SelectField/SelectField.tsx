import * as Popover from '@radix-ui/react-popover'
import React, {
	forwardRef,
	type JSX,
	useCallback,
	useEffect,
	useMemo,
	useRef,
	useState,
} from 'react'
import { useThemeContext } from '../../../context/ThemeContext'
import ChevronIcon from '../SVGElements/ChevronIcon'
import SearchIcon from '../SVGElements/SearchIcon'

export interface SelectFieldOption {
	label: string
	value: string | number
}

export interface SelectFieldProps {
	options: SelectFieldOption[]
	placeholder?: string
	value?: string | number
	onChange?: (value: string | number) => void
	label?: string
	showError?: string
	classNames?: string
	labelIcon?: JSX.Element
	allowClear?: boolean
}

// Below this many options a search box is more clutter than help, so it only
// shows up once scrolling through the list becomes the bigger annoyance.
const SEARCHABLE_OPTIONS_THRESHOLD = 8

const SelectField = forwardRef<HTMLDivElement, SelectFieldProps>(
	(
		{
			options,
			placeholder = 'Select...',
			value,
			onChange,
			label,
			showError,
			classNames = '',
			labelIcon,
			allowClear = true,
		},
		ref,
	) => {
		const { isLightTheme } = useThemeContext()
		const [isOpen, setIsOpen] = useState(false)
		const [searchQuery, setSearchQuery] = useState('')
		const [highlightedIndex, setHighlightedIndex] = useState<number>(-1)
		const listRef = useRef<HTMLUListElement>(null)
		const triggerRef = useRef<HTMLDivElement>(null)
		const searchInputRef = useRef<HTMLInputElement>(null)

		const isSearchable = options.length > SEARCHABLE_OPTIONS_THRESHOLD

		const extendedOptions = allowClear ? [{ label: placeholder, value: '' }, ...options] : options

		const filteredOptions = useMemo(() => {
			if (!isSearchable || !searchQuery.trim()) return extendedOptions

			const query = searchQuery.trim().toLowerCase()
			return extendedOptions.filter((opt) => opt.label.toLowerCase().includes(query))
		}, [extendedOptions, isSearchable, searchQuery])

		const selectedOption = extendedOptions.find((opt) => opt.value === value)

		useEffect(() => {
			if (!isOpen) setSearchQuery('')
		}, [isOpen])

		useEffect(() => {
			if (isSearchable) setHighlightedIndex(filteredOptions.length > 0 ? 0 : -1)
		}, [searchQuery, isSearchable])

		const handleKeyDown = useCallback(
			(e: React.KeyboardEvent) => {
				if (e.key === 'Tab') {
					setIsOpen(false)
					return
				}

				if (!isOpen && ['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(e.key)) {
					e.preventDefault()
					setIsOpen(true)
					setHighlightedIndex(0)
					return
				}

				if (isOpen) {
					switch (e.key) {
						case 'ArrowDown':
							e.preventDefault()
							setHighlightedIndex((prev) => (prev < filteredOptions.length - 1 ? prev + 1 : 0))
							break
						case 'ArrowUp':
							e.preventDefault()
							setHighlightedIndex((prev) => (prev > 0 ? prev - 1 : filteredOptions.length - 1))
							break
						case 'Enter':
						case ' ':
							if (e.key === ' ' && document.activeElement === searchInputRef.current) break
							e.preventDefault()
							if (highlightedIndex >= 0 && filteredOptions[highlightedIndex]) {
								onChange?.(filteredOptions[highlightedIndex].value)
								setIsOpen(false)
							}
							break
						case 'Escape':
							e.preventDefault()
							setIsOpen(false)
							break
						default:
							break
					}
				}
			},
			[isOpen, highlightedIndex, filteredOptions, onChange],
		)

		useEffect(() => {
			if (isOpen && highlightedIndex >= 0 && listRef.current) {
				const itemEl = listRef.current.children[highlightedIndex] as HTMLElement
				itemEl?.scrollIntoView({ block: 'nearest' })
			}
		}, [highlightedIndex, isOpen])

		return (
			<div className={`relative flex flex-col w-full ${classNames}`} ref={ref}>
				{label && (
					<span className="flex justify-start items-center gap-2 mb-1 w-full text-text_secondary_color">
						{labelIcon && <span>{labelIcon}</span>}
						<label id="select-label" className="font-semibold">
							{label}
						</label>
					</span>
				)}
				<Popover.Root open={isOpen} onOpenChange={setIsOpen}>
					<Popover.Trigger asChild>
						<div
							ref={triggerRef}
							tabIndex={0}
							role="combobox"
							aria-expanded={isOpen}
							aria-haspopup="listbox"
							aria-controls="select-listbox"
							aria-labelledby="select-label"
							className={`card-bg-color relative cursor-pointer font-semibold flex items-center justify-between w-full h-10 bg-white border duration-300 hover:border-royal_lilac rounded-lg px-3 outline-none focus-visible:ring focus-visible:ring-[rgba(var(--color-royal-lilac),0.2)] focus-visible:border-royal_lilac ${
								showError ? 'border-blush_pink' : 'input-border'
							}`}
							onKeyDown={handleKeyDown}
						>
							<span>{selectedOption ? selectedOption.label : placeholder}</span>
							<ChevronIcon
								color="rgb(var(--text-secondary-color))"
								classNames={`size-4 ${isOpen ? 'rotate-180' : ''}`}
							/>
						</div>
					</Popover.Trigger>
					<Popover.Portal>
						<Popover.Content
							side="bottom"
							align="start"
							sideOffset={4}
							avoidCollisions
							onOpenAutoFocus={(e) => {
								e.preventDefault()
								if (isSearchable) searchInputRef.current?.focus()
							}}
							onCloseAutoFocus={(e) => {
								e.preventDefault()
								triggerRef.current?.focus()
							}}
							className="z-20 card-bg-color card-shadow input-border flex flex-col p-2 rounded-xl w-[var(--radix-popover-trigger-width)] min-w-[150px]"
						>
							{isSearchable && (
								<div
									className={`flex items-center gap-2 mb-2 px-3 h-9 rounded-lg border flex-none ${
										isLightTheme ? 'bg-white border-pale_gray' : 'bg-slate_black border-iron_gray'
									}`}
								>
									<SearchIcon classNames="size-4 flex-none text-text_secondary_color" />
									<input
										ref={searchInputRef}
										type="text"
										value={searchQuery}
										onChange={(e) => setSearchQuery(e.target.value)}
										onKeyDown={handleKeyDown}
										placeholder="Search..."
										className="flex-1 bg-transparent outline-none placeholder:text-text_secondary_color text-sm"
									/>
								</div>
							)}
							<ul
								role="listbox"
								id="select-listbox"
								ref={listRef}
								className="max-h-60 overflow-auto"
							>
								{filteredOptions.length === 0 ? (
									<li className="flex items-center px-3 h-10 text-text_secondary_color text-sm">
										No results found
									</li>
								) : (
									filteredOptions.map((opt, index) => (
										<li
											key={opt.value}
											id={`option-${index}`}
											role="option"
											aria-selected={opt.value === value}
											className={`${
												index === highlightedIndex
													? isLightTheme
														? 'bg-light_gray'
														: 'bg-iron_gray'
													: isLightTheme
														? 'bg-white hover:bg-light_gray'
														: 'bg-slate_black hover:bg-iron_gray'
											} flex items-center justify-start font-medium px-3 h-10 rounded-md cursor-pointer duration-300`}
											onMouseEnter={() => setHighlightedIndex(index)}
											onClick={() => {
												onChange?.(opt.value)
												setIsOpen(false)
											}}
										>
											{opt.label}
										</li>
									))
								)}
							</ul>
						</Popover.Content>
					</Popover.Portal>
				</Popover.Root>
				{showError && <span className="mt-1 text-blush_pink text-sm">{showError}</span>}
			</div>
		)
	},
)

SelectField.displayName = 'SelectField'
export default SelectField
