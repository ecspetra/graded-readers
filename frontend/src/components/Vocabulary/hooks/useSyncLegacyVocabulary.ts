import { useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { useEffect, useRef } from 'react'
import { addVocabularyWordApi } from '../../../api/vocabulary'
import { useReaderStore } from '../../../store/useReaderStore'
import { vocabularyQueryKeys } from './vocabularyQueryKeys'

export const useSyncLegacyVocabulary = (isAuthenticated: boolean) => {
	const queryClient = useQueryClient()
	const pendingWords = useReaderStore((s) => s.pendingWords)
	const clearPendingWords = useReaderStore((s) => s.clearPendingWords)
	const isSyncingRef = useRef(false)

	useEffect(() => {
		if (!isAuthenticated || !pendingWords.length || isSyncingRef.current) return
		isSyncingRef.current = true

		void Promise.allSettled(
			pendingWords.map(({ bookId, word, sentence }) =>
				addVocabularyWordApi({ book: bookId, word, usageExample: sentence }),
			),
		)
			.then((results) => {
				const isOffline = results.some(
					(r) => r.status === 'rejected' && !(isAxiosError(r.reason) && r.reason.response),
				)
				if (!isOffline) clearPendingWords()
				return queryClient.invalidateQueries({ queryKey: vocabularyQueryKeys.all })
			})
			.finally(() => {
				isSyncingRef.current = false
			})
	}, [isAuthenticated, pendingWords, clearPendingWords, queryClient])
}
