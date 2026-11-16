import { type ApiVocabularyItem } from '../../../api/vocabulary'

export type VocabularyListLayout = 'verticalList' | 'largeGrid' | 'compactGrid'

export interface VocabularyListFiltersState {
	search: string
	bookId: string
	language: string
}

export interface VocabularyListItem {
	id: string
	// Для показа: первая буква заглавная. В БД слово хранится как в тексте
	word: string
	sentence: string
	// Пустая строка, если книгу удалили
	bookId: string
	bookName: string
	language: string
}

export interface VocabularyStats {
	totalWords: number
	booksWithWords: number
	uniqueLanguages: number
}

const capitalize = (value: string) => value.charAt(0).toUpperCase() + value.slice(1)

export const toVocabularyListItem = (item: ApiVocabularyItem): VocabularyListItem => ({
	id: item.id,
	word: capitalize(item.word),
	sentence: item.usageExample,
	bookId: item.book ?? '',
	bookName: item.bookTitle ?? '',
	language: item.language,
})
