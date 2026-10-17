import { type JSX } from 'react'
import {
	LANGUAGE_LEVEL,
	type LANGUAGE_LEVEL_KEY,
	LANGUAGE_LEVEL_RADIO_OPTIONS,
} from '../../../config/languageLevelFilters'
import Label from '../Label/Label'
import RadioOptions from '../RadioOptions/RadioOptions'
import './LevelRadioOptions.scss'

interface LevelRadioOptionsProps {
	selectedLevel: LANGUAGE_LEVEL_KEY
	value?: LANGUAGE_LEVEL_KEY
	defaultValue?: LANGUAGE_LEVEL_KEY
	onChange?: (value: LANGUAGE_LEVEL_KEY) => void
	disabledOption?: LANGUAGE_LEVEL_KEY
	label?: string
	labelIcon?: JSX.Element
}

const LevelRadioOptions: React.FC<LevelRadioOptionsProps> = ({
	selectedLevel,
	value,
	defaultValue,
	onChange,
	disabledOption,
	label = '',
	labelIcon,
}) => {
	return (
		<div className="mb-6 w-full">
			<span className="flex justify-between items-center gap-2 mb-3 w-full">
				{label && (
					<span className="flex items-center gap-2 text-text_secondary_color">
						{labelIcon && <span>{labelIcon}</span>}
						<label className="font-semibold">{label}</label>
					</span>
				)}
				{value && (
					<Label labelType="conversionLevel">
						{LANGUAGE_LEVEL[selectedLevel]} {selectedLevel}
					</Label>
				)}
			</span>
			<RadioOptions<LANGUAGE_LEVEL_KEY>
				options={LANGUAGE_LEVEL_RADIO_OPTIONS}
				defaultValue={defaultValue}
				value={value}
				onChange={onChange}
				disabledOption={disabledOption}
				classNames="flex justify-center items-center gap-2"
				optionsClassNames={`level-radio-options
                    flex items-center justify-center
                    w-[stretch] h-10 rounded-lg
                    text-sm font-bold
                    cursor-pointer select-none
                    transition-colors duration-300

                    focus-visible:outline-none
                    focus-visible:ring-2
                    focus-visible:ring-[rgba(var(--color-royal-lilac),0.5)]
                    focus-visible:ring-offset-2

                    data-[state=checked]:text-text_primary_color
                    data-[state=checked]:shadow-[0_4px_10px_0_rgba(var(--color-blush-pink),0.15)]
                    data-[disabled]:text-text_secondary_color`}
			/>
		</div>
	)
}

export default LevelRadioOptions
