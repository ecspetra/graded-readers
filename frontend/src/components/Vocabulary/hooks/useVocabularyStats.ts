import { useQuery } from '@tanstack/react-query'
import { getVocabularyStatsApi } from '../../../api/vocabulary'
import { vocabularyQueryKeys } from './vocabularyQueryKeys'

export const useVocabularyStats = () => {
	const { data, isLoading } = useQuery({
		queryKey: vocabularyQueryKeys.stats,
		queryFn: getVocabularyStatsApi,
	})

	return {
		books: data?.books ?? [],
		languages: data?.languages ?? [],
		stats: {
			totalWords: data?.totalWords ?? 0,
			booksWithWords: data?.books.length ?? 0,
			uniqueLanguages: data?.languages.length ?? 0,
		},
		isLoading,
	}
}
