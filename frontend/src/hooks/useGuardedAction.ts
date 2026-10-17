import { useCallback } from 'react'
import { type ModalGuard } from '../config/modalGuards'
import { useModalStore } from '../store/useModalStore'
import { useAuth } from './useAuth'

export const useGuardedAction = () => {
	const auth = useAuth()
	const openModalRaw = useModalStore((state) => state.openModal)

	return useCallback(
		(guard: ModalGuard, action: () => void) => {
			const substitute = guard(auth)

			if (substitute) {
				openModalRaw(substitute, {})
				return
			}

			action()
		},
		[auth, openModalRaw],
	)
}
