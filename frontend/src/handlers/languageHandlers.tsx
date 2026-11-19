import ISO6391 from 'iso-639-1'
import { SUPPORTED_LANGUAGE_CODES } from '../config/languages'

export const getLanguageName = (code: string, availableLanguages: string[]) => {
	const name = availableLanguages.includes(code) ? ISO6391.getName(code) : ''
	return name === '' ? code : name
}

export const getConvertibleLanguageCodes = () => SUPPORTED_LANGUAGE_CODES
