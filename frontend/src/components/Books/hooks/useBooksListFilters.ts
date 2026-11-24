import { useState } from 'react'
import { type BooksListFiltersState } from '../model/types'

export const useBooksListFilters = () => {
	const [filters, setFilters] = useState<BooksListFiltersState>({
		language: '',
		level: '',
		genre: '',
		search: '',
	})

	const isFiltered = Object.values(filters).some(Boolean)

	return { filters, setFilters, isFiltered }
}
