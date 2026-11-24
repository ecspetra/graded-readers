import { type VocabularyListFiltersState } from '../model/types'

export const vocabularyQueryKeys = {
	all: ['vocabulary'] as const,
	list: (filters: VocabularyListFiltersState) => ['vocabulary', 'list', filters] as const,
	book: (bookId: string) => ['vocabulary', 'book', bookId] as const,
	stats: ['vocabulary', 'stats'] as const,
}
