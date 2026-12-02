import * as RadioGroup from '@radix-ui/react-radio-group'
import type { ReactNode } from 'react'
import { cn } from '../../../lib/cn'

export interface RadioOption<T extends string> {
	value: T
	label: ReactNode
	disabled?: boolean
}

interface RadioOptionsProps<T extends string> {
	options: readonly RadioOption<T>[]
	value?: T
	defaultValue?: T
	onChange?: (value: T) => void
	disabledOption?: T
	className?: string
	optionClassName?: string
	ariaLabel?: string
	ariaLabelledBy?: string
}

const DEFAULT_OPTION_CLASS_NAME =
	"flex justify-start items-start gap-2 font-bold text-sm text-left select-none transition-colors duration-300 before:content-[''] before:flex-none before:block before:size-5 before:bg-subtle before:border before:border-line-strong before:rounded-full before:transition-colors before:duration-300 hover:before:bg-accent hover:before:border-accent data-[state=checked]:before:bg-accent data-[state=checked]:before:border-accent data-[state=checked]:before:shadow-[inset_0_0_0_4px_var(--surface-card)] data-[disabled]:before:bg-slate-blue/40 data-[disabled]:text-ink-muted data-[disabled]:cursor-not-allowed"

const RadioOptions = <T extends string>({
	options,
	value,
	defaultValue,
	onChange,
	disabledOption,
	className,
	optionClassName = DEFAULT_OPTION_CLASS_NAME,
	ariaLabel,
	ariaLabelledBy,
}: RadioOptionsProps<T>) => (
	<RadioGroup.Root
		value={value}
		defaultValue={defaultValue}
		onValueChange={(next) => onChange?.(next as T)}
		aria-label={ariaLabel}
		aria-labelledby={ariaLabelledBy}
		className={cn('w-full', className)}
	>
		{options.map((option) => (
			<RadioGroup.Item
				key={option.value}
				value={option.value}
				disabled={Boolean(option.disabled) || option.value === disabledOption}
				className={optionClassName}
			>
				{option.label}
			</RadioGroup.Item>
		))}
	</RadioGroup.Root>
)

export default RadioOptions
