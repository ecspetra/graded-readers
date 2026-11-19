import { GENRE } from '../../../config/genres'
import { getLevelLabel, LANGUAGE_LEVEL } from '../../../config/languageLevelFilters'
import { SUPPORTED_LANGUAGE_CODES } from '../../../config/languages'

const LEVEL_OPTIONS = Object.keys(LANGUAGE_LEVEL).map((level) => ({
	value: level,
	label: getLevelLabel(level),
}))

// Варианты фильтров не зависят от загруженной страницы: фильтрует сервер
export const useGetBooksListFilters = () => ({
	availableLanguages: SUPPORTED_LANGUAGE_CODES,
	levelOptions: LEVEL_OPTIONS,
	genreOptions: GENRE,
})
