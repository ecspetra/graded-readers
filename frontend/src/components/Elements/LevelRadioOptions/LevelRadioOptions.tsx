import { type ReactNode, useId } from 'react'
import {
	LANGUAGE_LEVEL,
	LANGUAGE_LEVEL_RADIO_OPTIONS,
	type LanguageLevel,
} from '../../../config/languageLevelFilters'
import FieldLabel from '../FieldLabel/FieldLabel'
import Label from '../Label/Label'
import RadioOptions from '../RadioOptions/RadioOptions'

interface LevelRadioOptionsProps {
	value: LanguageLevel
	onChange: (value: LanguageLevel) => void
	disabledOption?: LanguageLevel
	label?: string
	labelIcon?: ReactNode
}

const LevelRadioOptions = ({
	value,
	onChange,
	disabledOption,
	label,
	labelIcon,
}: LevelRadioOptionsProps) => {
	const labelId = useId()

	return (
		<div className="mb-6 w-full">
			<div className="flex flex-wrap justify-between items-center gap-2 mb-3 w-full">
				{label && (
					<FieldLabel id={labelId} icon={labelIcon} className="mb-0 w-auto">
						{label}
					</FieldLabel>
				)}
				<Label labelType="conversionLevel">
					{LANGUAGE_LEVEL[value]} {value}
				</Label>
			</div>
			<RadioOptions<LanguageLevel>
				options={LANGUAGE_LEVEL_RADIO_OPTIONS}
				value={value}
				onChange={onChange}
				disabledOption={disabledOption}
				ariaLabelledBy={label ? labelId : undefined}
				className="gap-2 grid grid-cols-3 sm:grid-cols-6"
				optionClassName="flex justify-center items-center rounded-lg h-11 sm:h-10 font-bold text-sm select-none transition-colors duration-300 gradient-outline data-[state=checked]:text-ink data-[state=checked]:shadow-[0_4px_10px_0_color-mix(in_oklab,var(--palette-blush-pink)_15%,transparent)] data-[disabled]:text-ink-muted"
			/>
		</div>
	)
}

export default LevelRadioOptions
