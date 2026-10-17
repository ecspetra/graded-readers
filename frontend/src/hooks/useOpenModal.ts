import { useCallback } from 'react'
import { MODAL_GUARDS } from '../config/modalGuardMap'
import { type ModalName, type ModalPropsMap } from '../config/modalNames'
import { useModalStore } from '../store/useModalStore'
import { useAuth } from './useAuth'

export const useOpenModal = () => {
	const auth = useAuth()
	const openModalRaw = useModalStore((state) => state.openModal)
	const setPendingModal = useModalStore((state) => state.setPendingModal)

	return useCallback(
		<K extends ModalName>(name: K, props: ModalPropsMap[K]) => {
			const substitute = MODAL_GUARDS[name]?.(auth)

			if (substitute) {
				setPendingModal({ name, props: props as Record<string, unknown> })
				openModalRaw(substitute, {})
				return
			}

			openModalRaw(name, props as Record<string, unknown>)
		},
		[auth, openModalRaw, setPendingModal],
	)
}
