import * as RadioGroup from '@radix-ui/react-radio-group'

interface Option<T extends string> {
	value: T
	label: React.ReactNode
	disabled?: boolean
}

interface RadioOptionsProps<T extends string> {
	options: Option<T>[]
	defaultValue?: T
	value?: T
	onChange?: (value: T) => void
	classNames?: string
	optionsClassNames?: string
	disabledOption?: T
}

const RadioOptions = <T extends string>({
	options,
	defaultValue,
	value,
	onChange,
	classNames = '',
	optionsClassNames = '',
	disabledOption,
}: RadioOptionsProps<T>) => {
	const radioGroupOptionsClassNames = optionsClassNames
		? optionsClassNames
		: `
                            flex justify-start items-start
                            before:content-[''] before:size-5 before:block before:mr-2 before:bg-light_gray before:rounded-full before:duration-300 before:border before:border-pale_gray
                            duration-300 text-sm font-bold cursor-pointer select-none

                            focus-visible:outline-none
                            focus-visible:ring-2
                            focus-visible:ring-[rgba(var(--color-royal-lilac),0.5)]
                            focus-visible:ring-offset-2

                            hover:before:bg-royal_lilac
                            hover:before:border-royal_lilac

                            data-[state=checked]:before:bg-royal_lilac
                            data-[state=checked]:before:border-royal_lilac

                            data-[disabled]:before:bg-[rgba(var(--color-slate-blue),0.4)]
                            data-[disabled]:text-text_secondary_color
                            data-[disabled]:cursor-not-allowed
                            data-[disabled]:pointer-events-none
			`

	return (
		<RadioGroup.Root
			value={value}
			defaultValue={defaultValue}
			onValueChange={onChange}
			className={`w-full ${classNames}`}
		>
			{options.map((item) => {
				const isDisabled = item.disabled || item.value === disabledOption

				return (
					<RadioGroup.Item
						key={item.value}
						value={item.value}
						disabled={isDisabled}
						className={radioGroupOptionsClassNames}
					>
						{item.label}
					</RadioGroup.Item>
				)
			})}
		</RadioGroup.Root>
	)
}

export default RadioOptions
