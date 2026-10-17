import ISO6391 from 'iso-639-1'

// Right-to-left / Arabic-script languages
const RTL_LANGUAGE_CODES = ['ar', 'he', 'fa', 'ur', 'ps', 'dv', 'ku', 'sd', 'ug', 'yi']
// Logographic ("hieroglyphic") scripts
const LOGOGRAPHIC_LANGUAGE_CODES = ['zh', 'ja', 'ko']

const EXCLUDED_LANGUAGE_CODES = [...RTL_LANGUAGE_CODES, ...LOGOGRAPHIC_LANGUAGE_CODES]

export const getAllLanguages = () => {
	const allLanguages = ISO6391.getAllCodes().map((code) => ({
		code,
		name: ISO6391.getName(code),
	}))

	return allLanguages
}

export const getAvailableLanguages = (availableLanguages: string[]) => {
	const allLanguages = getAllLanguages()

	const filteredLanguages = availableLanguages
		? allLanguages.filter((lang) => availableLanguages.includes(lang.code))
		: allLanguages

	return filteredLanguages
}

export const getLanguageName = (code: string, availableLanguages: string[]) => {
	const languages = getAvailableLanguages(availableLanguages)
	return languages.find((lang) => lang.code === code)?.name || code
}

const excludeUnsupportedScripts = (codes: string[]) =>
	codes.filter((code) => !EXCLUDED_LANGUAGE_CODES.includes(code))

// All languages the app can convert books into, excluding Arabic-script/RTL and
// logographic ("hieroglyphic") scripts.
export const getConvertibleLanguageCodes = () => excludeUnsupportedScripts(ISO6391.getAllCodes())

export const excludeUnsupportedLanguageCodes = excludeUnsupportedScripts
