import { skipToken, useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { getBookVocabularyApi } from '../../../api/vocabulary'
import { toVocabularyListItem, type VocabularyListItem } from '../model/types'
import { vocabularyQueryKeys } from './vocabularyQueryKeys'

const EMPTY: VocabularyListItem[] = []

export const useBookVocabulary = (bookId: string | undefined) => {
	const { data, isLoading } = useQuery({
		queryKey: vocabularyQueryKeys.book(bookId ?? ''),
		queryFn: bookId ? () => getBookVocabularyApi(bookId) : skipToken,
	})

	const words = useMemo(() => data?.map(toVocabularyListItem) ?? EMPTY, [data])

	return { words, isLoading }
}
