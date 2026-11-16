import { type InfiniteData, useMutation, useQueryClient } from '@tanstack/react-query'
import { isAxiosError } from 'axios'
import { type DrfPaginatedResponse } from '../../../api/books'
import {
	addVocabularyWordApi,
	type ApiVocabularyItem,
	removeVocabularyWordApi,
} from '../../../api/vocabulary'
import { useToastApi } from '../../../api/toast-api'
import { vocabularyQueryKeys } from './vocabularyQueryKeys'

interface AddWordVariables {
	bookId: string
	word: string
	sentence?: string
}

type ListPages = InfiniteData<DrfPaginatedResponse<ApiVocabularyItem>>

const TEMP_ID_PREFIX = 'temp-'

// Первое сообщение из ответа DRF вида {"word": ["..."]}, иначе общий текст
const getErrorMessage = (error: unknown, fallback: string): string => {
	if (isAxiosError(error) && error.response?.data && typeof error.response.data === 'object') {
		const first = Object.values(error.response.data as Record<string, unknown>)[0]
		if (Array.isArray(first) && typeof first[0] === 'string') return first[0]
		if (typeof first === 'string') return first
	}
	return fallback
}

// Добавление и удаление слова. Списки книги обновляются сразу (оптимистично),
// чтобы подчёркивание в ридере не ждало ответа сервера; потом всё сверяется с API
export const useVocabularyMutations = () => {
	const queryClient = useQueryClient()
	const { toast } = useToastApi()

	const invalidateAll = () => queryClient.invalidateQueries({ queryKey: vocabularyQueryKeys.all })

	const addMutation = useMutation({
		mutationFn: ({ bookId, word, sentence = '' }: AddWordVariables) =>
			addVocabularyWordApi({ book: bookId, word, usageExample: sentence }),
		onMutate: async ({ bookId, word, sentence = '' }) => {
			const key = vocabularyQueryKeys.book(bookId)
			await queryClient.cancelQueries({ queryKey: key })
			const previous = queryClient.getQueryData<ApiVocabularyItem[]>(key)
			const optimistic: ApiVocabularyItem = {
				id: `${TEMP_ID_PREFIX}${Date.now()}`,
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
			toast.error(getErrorMessage(error, 'Could not save the word. Please try again.'))
		},
		onSettled: invalidateAll,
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
			toast.error(getErrorMessage(error, 'Could not remove the word. Please try again.'))
		},
		onSettled: invalidateAll,
	})

	return {
		addWord: (variables: AddWordVariables) => addMutation.mutate(variables),
		// Слово ещё не сохранено на сервере: удалять нечего, дождёмся ответа
		removeWord: (id: string) => {
			if (!id.startsWith(TEMP_ID_PREFIX)) removeMutation.mutate(id)
		},
	}
}
