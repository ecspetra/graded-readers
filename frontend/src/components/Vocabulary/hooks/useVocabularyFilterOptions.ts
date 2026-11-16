import { useMemo } from 'react'
import { getLanguageName } from '../../../handlers/languageHandlers'
import { useVocabularyStats } from './useVocabularyStats'

// В фильтрах только те книги и языки, в которых есть сохранённые слова
export const useVocabularyFilterOptions = () => {
	const { books, languages } = useVocabularyStats()

	const bookOptions = useMemo(
		() => [
			{ value: 'all', label: 'All Books' },
			...books.map((b) => ({ value: b.id, label: b.title })),
		],
		[books],
	)

	const languageOptions = useMemo(
		() => [
			{ value: 'all', label: 'All Languages' },
			...languages.map((code) => ({ value: code, label: getLanguageName(code, [code]) })),
		],
		[languages],
	)

	return { bookOptions, languageOptions }
}
