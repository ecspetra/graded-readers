import ISO6391 from 'iso-639-1'
import { SUPPORTED_LANGUAGE_CODES } from '../config/languages'

const getAllLanguages = () => {
	const allLanguages = ISO6391.getAllCodes().map((code) => ({
		code,
		name: ISO6391.getName(code),
	}))

	return allLanguages
}

const getAvailableLanguages = (availableLanguages: string[]) => {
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

// Языки, в которые можно конвертировать книгу: только поддерживаемые бэкендом
export const getConvertibleLanguageCodes = () => SUPPORTED_LANGUAGE_CODES
