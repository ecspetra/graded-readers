export type VocabularyListLayout = 'verticalList' | 'largeGrid' | 'compactGrid'

export interface VocabularyListFiltersState {
	search: string
	bookId: string
	language: string
}

export interface VocabularyListItem {
	word: string
	sentence: string
	bookId: string
	bookName: string
	language: string
}
