import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { getBookVocabularyApi } from '../../../api/vocabulary'
import { toVocabularyListItem, type VocabularyListItem } from '../model/types'
import { vocabularyQueryKeys } from './vocabularyQueryKeys'

const EMPTY: VocabularyListItem[] = []

// Все сохранённые слова книги: для ридера (подчёркивание, панель Vocabulary)
// и для блока словаря на странице книги
export const useBookVocabulary = (bookId: string | undefined) => {
	const { data, isLoading } = useQuery({
		queryKey: vocabularyQueryKeys.book(bookId ?? ''),
		queryFn: () => getBookVocabularyApi(bookId!),
		enabled: Boolean(bookId),
	})

	const words = useMemo(() => data?.map(toVocabularyListItem) ?? EMPTY, [data])

	return { words, isLoading }
}
