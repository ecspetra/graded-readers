import type { ModalGuard } from '../config/modalGuards'
import { useModalStore } from '../store/useModalStore'
import { useAuth } from './useAuth'

export const useGuardedAction = () => {
	const auth = useAuth()
	const openPropslessModal = useModalStore((state) => state.openPropslessModal)

	return (guard: ModalGuard, action: () => unknown) => {
		const substitute = guard(auth)
		if (substitute) {
			openPropslessModal(substitute)
			return
		}
		void action()
	}
}
