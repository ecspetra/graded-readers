import { useMemo } from 'react'
import { toLanguageOptions } from '../../../handlers/languageHandlers'
import SelectField, { type SelectFieldProps } from '../SelectField/SelectField'

interface LanguageSelectProps extends Omit<SelectFieldProps, 'options'> {
	languages: readonly string[]
}

const LanguageSelect = ({
	languages,
	placeholder = 'All Languages',
	...props
}: LanguageSelectProps) => {
	const options = useMemo(() => toLanguageOptions(languages), [languages])
	return <SelectField options={options} placeholder={placeholder} {...props} />
}

export default LanguageSelect
