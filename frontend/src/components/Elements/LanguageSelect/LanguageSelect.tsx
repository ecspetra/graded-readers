import { type JSX } from 'react'
import { getLanguageName } from '../../../handlers/languageHandlers'
import SelectField from '../SelectField/SelectField'

interface LanguageSelectProps {
	availableLanguages: string[]
	selectedLanguage?: string
	classNames?: string
	onChange?: (lang: string) => void
	placeholder?: string
	label?: string
	labelIcon?: JSX.Element
	allowClear?: boolean
}

const LanguageSelect: React.FC<LanguageSelectProps> = ({
	availableLanguages,
	selectedLanguage,
	classNames = '',
	onChange,
	placeholder = 'All Languages',
	label = '',
	labelIcon,
	allowClear = true,
}) => {
	const languageOptions = availableLanguages.map((lang) => ({
		value: lang,
		label: getLanguageName(lang, availableLanguages!),
	}))

	return (
		<SelectField
			options={languageOptions}
			placeholder={placeholder}
			value={selectedLanguage}
			onChange={(value) => onChange?.(String(value))}
			classNames={classNames}
			label={label}
			labelIcon={labelIcon}
			allowClear={allowClear}
		/>
	)
}

export default LanguageSelect
