import { useState } from 'react'
import { EMPTY_BOOKS_FILTERS, type BooksListFiltersState } from '../model/types'

export const useBooksListFilters = () => {
	const [filters, setFilters] = useState<BooksListFiltersState>(EMPTY_BOOKS_FILTERS)
	const { language, level, genre, search } = filters
	const isFiltered = [language, level, genre, search.trim()].some(Boolean)

	return { filters, setFilters, isFiltered }
}
