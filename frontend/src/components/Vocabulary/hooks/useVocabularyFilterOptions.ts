import { useMemo } from 'react'
import { useVocabularyStats } from './useVocabularyStats'

export const useVocabularyFilterOptions = () => {
	const { books, languages } = useVocabularyStats()

	const bookOptions = useMemo(() => books.map((b) => ({ value: b.id, label: b.title })), [books])

	return { bookOptions, languages }
}
