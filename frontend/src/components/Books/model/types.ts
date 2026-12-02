export interface BooksListFiltersState {
	language: string
	level: string
	genre: string
	search: string
}

export const EMPTY_BOOKS_FILTERS: BooksListFiltersState = {
	language: '',
	level: '',
	genre: '',
	search: '',
}
