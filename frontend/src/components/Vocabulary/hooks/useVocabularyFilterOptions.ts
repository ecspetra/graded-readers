import { useMemo } from 'react'
import { useVocabularyStats } from './useVocabularyStats'

// В фильтрах только те книги и языки, в которых есть сохранённые слова.
// Пункт «все» не нужен: его добавляет сам SelectField (плейсхолдер)
export const useVocabularyFilterOptions = () => {
	const { books, languages } = useVocabularyStats()

	const bookOptions = useMemo(() => books.map((b) => ({ value: b.id, label: b.title })), [books])

	return { bookOptions, languages }
}
