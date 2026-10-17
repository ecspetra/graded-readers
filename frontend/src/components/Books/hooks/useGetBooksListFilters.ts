import { GENRE } from '../../../config/genres'
import { LANGUAGE_LEVEL } from '../../../config/languageLevelFilters'
import { excludeUnsupportedLanguageCodes } from '../../../handlers/languageHandlers'
import { type BookListItem } from '../../../types/book'

export const useGetBooksListFilters = (books: BookListItem[] = []) => {
	const levelOptions = Object.entries(LANGUAGE_LEVEL).map(([level, label]) => ({
		value: level,
		label: `${level} ${label}`,
	}))

	const genreOptions = GENRE

	const availableLanguages = excludeUnsupportedLanguageCodes([
		...new Set(books.flatMap((book) => book.languages ?? [])),
	])

	return {
		availableLanguages,
		levelOptions,
		genreOptions,
	}
}
