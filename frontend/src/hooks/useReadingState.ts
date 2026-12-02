import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateReadingStateApi } from '../api/books'
import { authQueryKeys, bookQueryKeys } from '../api/queryKeys'
import type { ReadingStateUpdate } from '../types/book'
import { useToastApi } from './useToastApi'

export const useInvalidateBook = () => {
	const queryClient = useQueryClient()

	return (bookId: string, { includeAccount = false } = {}) => {
		void queryClient.invalidateQueries({ queryKey: bookQueryKeys.lists })
		void queryClient.invalidateQueries({ queryKey: bookQueryKeys.detail(bookId) })
		if (includeAccount) void queryClient.invalidateQueries({ queryKey: authQueryKeys.account })
	}
}

export const useReadingState = () => {
	const invalidateBook = useInvalidateBook()
	const { toast } = useToastApi()

	const mutation = useMutation({
		mutationFn: ({ bookId, update }: { bookId: string; update: ReadingStateUpdate }) =>
			updateReadingStateApi(bookId, update),
		onSuccess: (_state, { bookId, update }) =>
			invalidateBook(bookId, { includeAccount: 'isFinished' in update }),
		onError: () => toast.error('Could not save the change. Please try again.'),
	})

	return {
		updateReadingState: (bookId: string, update: ReadingStateUpdate) =>
			mutation.mutate({ bookId, update }),
		isSaving: mutation.isPending,
	}
}
