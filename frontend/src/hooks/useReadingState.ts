import { useMutation, useQueryClient } from '@tanstack/react-query'
import { updateReadingStateApi } from '../api/books'
import { useToastApi } from '../api/toast-api'
import { type ReadingStateUpdate } from '../types/book'
import { ACCOUNT_QUERY_KEY } from './useAuth'

// Избранное, «прочитано» и прогресс книги для текущего пользователя (PATCH reading-state)
export const useReadingState = () => {
	const queryClient = useQueryClient()
	const { toast } = useToastApi()

	const mutation = useMutation({
		mutationFn: ({ bookId, update }: { bookId: string; update: ReadingStateUpdate }) =>
			updateReadingStateApi(bookId, update),
		onSuccess: (_state, { bookId, update }) => {
			queryClient.invalidateQueries({ queryKey: ['books'] })
			queryClient.invalidateQueries({ queryKey: ['book', bookId] })
			if ('isFinished' in update) queryClient.invalidateQueries({ queryKey: ACCOUNT_QUERY_KEY })
		},
		onError: () => toast.error('Could not save the change. Please try again.'),
	})

	return {
		updateReadingState: (bookId: string, update: ReadingStateUpdate) =>
			mutation.mutate({ bookId, update }),
		isSaving: mutation.isPending,
	}
}
