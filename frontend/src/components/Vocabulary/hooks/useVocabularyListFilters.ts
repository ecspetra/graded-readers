import { useState } from 'react'
import { type VocabularyListFiltersState } from '../model/types'

export const useVocabularyListFilters = (initialBookId = 'all') => {
	const [filters, setFilters] = useState<VocabularyListFiltersState>({
		search: '',
		bookId: initialBookId,
		language: 'all',
	})

	const isFiltered = filters.search !== '' || filters.bookId !== 'all' || filters.language !== 'all'

	return { filters, setFilters, isFiltered }
}
