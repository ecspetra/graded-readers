import { type InfiniteData, useMutation, useQueryClient } from '@tanstack/react-query'
import { getApiErrorMessage } from '../../../api/errors'
import type { DrfPaginatedResponse } from '../../../api/pagination'
import {
	addVocabularyWordApi,
	type ApiVocabularyItem,
	removeVocabularyWordApi,
} from '../../../api/vocabulary'
import { authQueryKeys } from '../../../api/queryKeys'
import { useToastApi } from '../../../hooks/useToastApi'
import { vocabularyQueryKeys } from './vocabularyQueryKeys'

interface AddWordVariables {
	bookId: string
	word: string
	sentence?: string
}

type ListPages = InfiniteData<DrfPaginatedResponse<ApiVocabularyItem>>

const TEMP_ID_PREFIX = 'temp-'

export const useVocabularyMutations = () => {
	const queryClient = useQueryClient()
	const { toast } = useToastApi()

	const invalidateAll = () => queryClient.invalidateQueries({ queryKey: vocabularyQueryKeys.all })
	const invalidateAccount = () => queryClient.invalidateQueries({ queryKey: authQueryKeys.account })
	const handleSettled = () => Promise.all([invalidateAll(), invalidateAccount()])

	const addMutation = useMutation({
		mutationFn: ({ bookId, word, sentence = '' }: AddWordVariables) =>
			addVocabularyWordApi({ book: bookId, word, usageExample: sentence }),
		onMutate: async ({ bookId, word, sentence = '' }) => {
			const key = vocabularyQueryKeys.book(bookId)
			await queryClient.cancelQueries({ queryKey: key })
			const previous = queryClient.getQueryData<ApiVocabularyItem[]>(key)
			const optimistic: ApiVocabularyItem = {
				id: `${TEMP_ID_PREFIX}${crypto.randomUUID()}`,
				word,
				usageExample: sentence,
				language: '',
				book: bookId,
				bookTitle: null,
				createdAt: new Date().toISOString(),
			}
			queryClient.setQueryData<ApiVocabularyItem[]>(key, (old = []) => [...old, optimistic])
			return { key, previous }
		},
		onError: (error, _vars, context) => {
			if (context) queryClient.setQueryData(context.key, context.previous)
			toast.error(getApiErrorMessage(error, 'Could not save the word. Please try again.'))
		},
		onSettled: handleSettled,
	})

	const removeMutation = useMutation({
		mutationFn: removeVocabularyWordApi,
		onMutate: async (id: string) => {
			await queryClient.cancelQueries({ queryKey: vocabularyQueryKeys.all })
			const snapshot = queryClient.getQueriesData({ queryKey: vocabularyQueryKeys.all })

			queryClient.setQueriesData<ApiVocabularyItem[]>(
				{ queryKey: [...vocabularyQueryKeys.all, 'book'] },
				(old) => old?.filter((item) => item.id !== id),
			)
			queryClient.setQueriesData<ListPages>(
				{ queryKey: [...vocabularyQueryKeys.all, 'list'] },
				(old) =>
					old && {
						...old,
						pages: old.pages.map((page) => ({
							...page,
							results: page.results.filter((item) => item.id !== id),
						})),
					},
			)
			return { snapshot }
		},
		onError: (error, _id, context) => {
			context?.snapshot.forEach(([key, data]) => queryClient.setQueryData(key, data))
			toast.error(getApiErrorMessage(error, 'Could not remove the word. Please try again.'))
		},
		onSettled: handleSettled,
	})

	return {
		addWord: (variables: AddWordVariables) => addMutation.mutate(variables),
		removeWord: (id: string) => {
			if (!id.startsWith(TEMP_ID_PREFIX)) removeMutation.mutate(id)
		},
	}
}
