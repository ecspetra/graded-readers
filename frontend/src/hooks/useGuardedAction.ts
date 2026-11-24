import { useCallback } from 'react'
import { type ModalGuard } from '../config/modalGuards'
import { useModalStore } from '../store/useModalStore'
import { useAuth } from './useAuth'

export const useGuardedAction = () => {
	const auth = useAuth()
	const openPropslessModal = useModalStore((state) => state.openPropslessModal)

	return useCallback(
		(guard: ModalGuard, action: () => void | Promise<void>) => {
			const substitute = guard(auth)

			if (substitute) {
				openPropslessModal(substitute)
				return
			}

			void action()
		},
		[auth, openPropslessModal],
	)
}
