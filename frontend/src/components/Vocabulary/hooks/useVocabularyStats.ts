import { useQuery } from '@tanstack/react-query'
import { useMemo } from 'react'
import { getVocabularyStatsApi } from '../../../api/vocabulary'
import type { VocabularyStats } from '../model/types'
import { vocabularyQueryKeys } from './vocabularyQueryKeys'

export const useVocabularyStats = () => {
	const { data, isLoading } = useQuery({
		queryKey: vocabularyQueryKeys.stats,
		queryFn: getVocabularyStatsApi,
	})

	return useMemo(() => {
		const books = data?.books ?? []
		const languages = data?.languages ?? []
		const stats: VocabularyStats = {
			totalWords: data?.totalWords ?? 0,
			booksWithWords: books.length,
			uniqueLanguages: languages.length,
		}
		return {
			languages,
			bookOptions: books.map(({ id, title }) => ({ value: id, label: title })),
			stats,
			isLoading,
		}
	}, [data, isLoading])
}
