import { MODAL_GUARDS } from '../config/modalGuardMap'
import type { ModalName, ModalPropsMap } from '../config/modalNames'
import { toModalState, useModalStore } from '../store/useModalStore'
import { useAuth } from './useAuth'

export const useOpenModal = () => {
	const auth = useAuth()
	const openModal = useModalStore((state) => state.openModal)
	const openPropslessModal = useModalStore((state) => state.openPropslessModal)
	const setPendingModal = useModalStore((state) => state.setPendingModal)

	return <K extends ModalName>(name: K, props: ModalPropsMap[K]) => {
		const substitute = MODAL_GUARDS[name]?.(auth)
		if (substitute) {
			setPendingModal(toModalState(name, props))
			openPropslessModal(substitute)
			return
		}
		openModal(name, props)
	}
}
