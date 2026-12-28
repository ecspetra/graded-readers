import { matchPath } from 'react-router-dom'
import { LANGUAGE_LEVELS, type LanguageLevel } from '../config/languageLevelFilters'
import { SUPPORTED_LANGUAGE_CODES } from '../config/languages'
import { ROUTE_PATHS, ROUTES } from '../constants/routes'
import { getLanguageName } from './languageHandlers'

export interface CatalogLevel {
	language: string
	level: LanguageLevel
}

export const getLevelBooksPath = ({ language, level }: CatalogLevel) =>
	ROUTE_PATHS.levelBooks(getLanguageName(language), level)

export const getLevelBooksTitle = ({ language, level }: CatalogLevel) =>
	`${getLanguageName(language)} books for level ${level}`

export const parseLevelBooksPath = (pathname: string): CatalogLevel | null => {
	const params = matchPath(ROUTES.LEVEL_BOOKS, pathname)?.params
	const language = SUPPORTED_LANGUAGE_CODES.find(
		(code) => getLanguageName(code).toLowerCase() === params?.language,
	)
	const level = LANGUAGE_LEVELS.find((name) => name.toLowerCase() === params?.level)
	return language && level ? { language, level } : null
}
