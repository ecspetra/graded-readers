import { useState } from 'react'
import { type VocabularyListFiltersState } from '../model/types'

export const useVocabularyListFilters = (initialBookId = '') => {
	const [filters, setFilters] = useState<VocabularyListFiltersState>({
		bookId: initialBookId,
		language: '',
	})

	const isFiltered = filters.bookId !== '' || filters.language !== ''

	return { filters, setFilters, isFiltered }
}
