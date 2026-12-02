import ISO6391 from 'iso-639-1'
import { SUPPORTED_LANGUAGE_CODES } from '../config/languages'

export const getLanguageName = (code: string) => ISO6391.getName(code) || code

export const toLanguageOptions = (codes: readonly string[]) =>
	codes.map((code) => ({ value: code, label: getLanguageName(code) }))

export const CONVERTIBLE_LANGUAGE_CODES = SUPPORTED_LANGUAGE_CODES
