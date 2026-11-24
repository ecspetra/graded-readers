import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateReadingStateApi } from '../api/books'
import { useToastApi } from '../api/toast-api'
import { type ReadingStateUpdate } from '../types/book'
import { authQueryKeys, bookQueryKeys } from '../api/queryKeys'

export const useReadingState = () => {
	const queryClient = useQueryClient()
	const { toast } = useToastApi()

	const mutation = useMutation({
		mutationFn: ({ bookId, update }: { bookId: string; update: ReadingStateUpdate }) =>
			updateReadingStateApi(bookId, update),
		onSuccess: (_state, { bookId, update }) => {
			void queryClient.invalidateQueries({ queryKey: bookQueryKeys.lists })
			void queryClient.invalidateQueries({ queryKey: bookQueryKeys.detail(bookId) })
			if ('isFinished' in update) {
				void queryClient.invalidateQueries({ queryKey: authQueryKeys.account })
			}
		},
		onError: () => toast.error('Could not save the change. Please try again.'),
	})

	return {
		updateReadingState: (bookId: string, update: ReadingStateUpdate) =>
			mutation.mutate({ bookId, update }),
		isSaving: mutation.isPending,
	}
}
