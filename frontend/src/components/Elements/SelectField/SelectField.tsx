import * as Popover from '@radix-ui/react-popover'
import {
	type KeyboardEvent,
	type ReactNode,
	useEffect,
	useId,
	useMemo,
	useRef,
	useState,
} from 'react'
import { cn } from '../../../lib/cn'
import FieldLabel from '../FieldLabel/FieldLabel'
import ChevronIcon from '../SVGElements/ChevronIcon'
import SearchIcon from '../SVGElements/SearchIcon'

export interface SelectFieldOption {
	label: string
	value: string
}

export interface SelectFieldProps {
	options: SelectFieldOption[]
	placeholder?: string
	value?: string
	onChange?: (value: string) => void
	label?: string
	error?: string
	className?: string
	labelIcon?: ReactNode
	labelHint?: ReactNode
	allowClear?: boolean
}

const SEARCHABLE_OPTIONS_THRESHOLD = 8

const filterOptions = (options: SelectFieldOption[], searchQuery: string) => {
	const query = searchQuery.trim().toLowerCase()
	return query ? options.filter((option) => option.label.toLowerCase().includes(query)) : options
}

const SelectField = ({
	options,
	placeholder = 'Select...',
	value,
	onChange,
	label,
	error,
	className,
	labelIcon,
	labelHint,
	allowClear = true,
}: SelectFieldProps) => {
	const id = useId()
	const labelId = `${id}-label`
	const listboxId = `${id}-listbox`
	const [isOpen, setIsOpen] = useState(false)
	const [searchQuery, setSearchQuery] = useState('')
	const [highlightedIndex, setHighlightedIndex] = useState(-1)
	const listRef = useRef<HTMLUListElement>(null)
	const triggerRef = useRef<HTMLButtonElement>(null)
	const searchInputRef = useRef<HTMLInputElement>(null)
	const isClosedByOutsideClickRef = useRef(false)

	const isSearchable = options.length > SEARCHABLE_OPTIONS_THRESHOLD

	const allOptions = useMemo(
		() => (allowClear ? [{ label: placeholder, value: '' }, ...options] : options),
		[allowClear, placeholder, options],
	)

	const visibleOptions = useMemo(
		() => (isSearchable ? filterOptions(allOptions, searchQuery) : allOptions),
		[allOptions, isSearchable, searchQuery],
	)

	const selectedOption = allOptions.find((option) => option.value === value)
	const selectedIndex = visibleOptions.findIndex((option) => option.value === value)

	const handleOpenChange = (open: boolean) => {
		setIsOpen(open)
		setSearchQuery('')
		setHighlightedIndex(open ? Math.max(selectedIndex, 0) : -1)
	}

	const handleSearchChange = (query: string) => {
		setSearchQuery(query)
		setHighlightedIndex(filterOptions(allOptions, query).length > 0 ? 0 : -1)
	}

	const selectOption = (option: SelectFieldOption) => {
		onChange?.(option.value)
		handleOpenChange(false)
	}

	const moveHighlight = (step: number) => {
		const count = visibleOptions.length
		if (count) setHighlightedIndex((prev) => (prev + step + count) % count)
	}

	const handleKeyDown = (event: KeyboardEvent) => {
		if (event.key === 'Tab') {
			if (isOpen) handleOpenChange(false)
			return
		}

		if (!isOpen) {
			if (['ArrowDown', 'ArrowUp', 'Enter', ' '].includes(event.key)) {
				event.preventDefault()
				handleOpenChange(true)
			}
			return
		}

		switch (event.key) {
			case 'ArrowDown':
				event.preventDefault()
				moveHighlight(1)
				break
			case 'ArrowUp':
				event.preventDefault()
				moveHighlight(-1)
				break
			case 'Home':
				event.preventDefault()
				setHighlightedIndex(0)
				break
			case 'End':
				event.preventDefault()
				setHighlightedIndex(visibleOptions.length - 1)
				break
			case 'Enter':
			case ' ': {
				if (event.key === ' ' && event.target === searchInputRef.current) break
				event.preventDefault()
				const highlighted = visibleOptions[highlightedIndex]
				if (highlighted) selectOption(highlighted)
				break
			}
			case 'Escape':
				event.preventDefault()
				handleOpenChange(false)
				break
		}
	}

	useEffect(() => {
		if (!isOpen || highlightedIndex < 0) return
		listRef.current?.children.item(highlightedIndex)?.scrollIntoView({ block: 'nearest' })
	}, [highlightedIndex, isOpen])

	const displayLabel = selectedOption?.label ?? placeholder
	const activeDescendant =
		isOpen && highlightedIndex >= 0 ? `${id}-option-${highlightedIndex}` : undefined

	return (
		<div className={cn('relative flex flex-col w-full min-w-0', className)}>
			{label && (
				<div className="flex items-center gap-1 mb-1">
					<FieldLabel id={labelId} icon={labelIcon} className="mb-0 w-auto">
						{label}
					</FieldLabel>
					{labelHint}
				</div>
			)}
			<Popover.Root open={isOpen} onOpenChange={handleOpenChange}>
				<Popover.Trigger asChild>
					<button
						ref={triggerRef}
						type="button"
						role="combobox"
						aria-expanded={isOpen}
						aria-haspopup="listbox"
						aria-controls={listboxId}
						aria-labelledby={label ? labelId : undefined}
						aria-label={label ? undefined : displayLabel || placeholder}
						aria-activedescendant={isSearchable ? undefined : activeDescendant}
						aria-invalid={Boolean(error)}
						onKeyDown={handleKeyDown}
						className={cn(
							'flex justify-between items-center gap-2 bg-card px-3 border rounded-xl w-full min-w-0 h-11 font-semibold text-left transition-colors duration-300 hover:border-accent',
							error ? 'border-danger' : 'border-line-strong',
						)}
					>
						<span className="min-w-0 truncate" title={displayLabel}>
							{displayLabel}
						</span>
						<ChevronIcon
							color="var(--ink-muted)"
							className={cn('flex-none size-4 transition-transform', isOpen && 'rotate-180')}
						/>
					</button>
				</Popover.Trigger>
				<Popover.Portal>
					<Popover.Content
						side="bottom"
						align="start"
						sideOffset={4}
						collisionPadding={8}
						onOpenAutoFocus={(event) => {
							event.preventDefault()
							if (isSearchable) searchInputRef.current?.focus()
						}}
						onInteractOutside={() => {
							isClosedByOutsideClickRef.current = true
						}}
						onCloseAutoFocus={(event) => {
							event.preventDefault()
							if (!isClosedByOutsideClickRef.current) triggerRef.current?.focus()
							isClosedByOutsideClickRef.current = false
						}}
						className="z-40 flex flex-col bg-card shadow-card p-2 border border-line-strong rounded-xl w-max min-w-[max(var(--radix-popover-trigger-width),150px)] max-w-[min(360px,calc(100vw-16px))] data-[state=open]:animate-fade-in"
					>
						{isSearchable && (
							<div className="flex flex-none items-center gap-2 bg-card mb-2 px-3 border border-line-strong rounded-lg h-10 focus-ring-within">
								<SearchIcon className="flex-none size-4 text-ink-muted" />
								<input
									ref={searchInputRef}
									type="text"
									value={searchQuery}
									onChange={(event) => handleSearchChange(event.target.value)}
									onKeyDown={handleKeyDown}
									placeholder="Search..."
									aria-label="Search options"
									aria-controls={listboxId}
									aria-activedescendant={activeDescendant}
									className="flex-1 bg-transparent min-w-0 font-semibold text-base sm:text-sm"
								/>
							</div>
						)}
						<ul
							role="listbox"
							id={listboxId}
							ref={listRef}
							aria-labelledby={label ? labelId : undefined}
							className="max-h-60 overflow-auto overscroll-contain"
						>
							{visibleOptions.length === 0 ? (
								<li className="flex items-center px-3 min-h-10 font-semibold text-ink-muted text-sm">
									No results found
								</li>
							) : (
								visibleOptions.map((option, index) => (
									<li
										key={option.value || 'empty'}
										id={`${id}-option-${index}`}
										role="option"
										aria-selected={option.value === value}
										onMouseEnter={() => setHighlightedIndex(index)}
										onClick={() => selectOption(option)}
										className={cn(
											'flex items-center gap-2 px-3 py-2 rounded-md min-h-11 sm:min-h-10 font-semibold transition-colors duration-300 cursor-pointer',
											index === highlightedIndex ? 'bg-subtle' : 'bg-card',
											option.value === value && 'text-accent',
										)}
									>
										<span className="break-words line-clamp-2" title={option.label}>
											{option.label}
										</span>
									</li>
								))
							)}
						</ul>
					</Popover.Content>
				</Popover.Portal>
			</Popover.Root>
			{error && <span className="mt-1 text-danger text-sm">{error}</span>}
		</div>
	)
}

export default SelectField
