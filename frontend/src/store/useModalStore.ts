import { create } from 'zustand'
import type { ModalName, ModalPropsMap, ModalState, PropslessModalName } from '../config/modalNames'

interface ModalStoreState {
	activeModal: ModalState | null
	pendingModal: ModalState | null
	openModal: <K extends ModalName>(name: K, props: ModalPropsMap[K]) => void
	openPropslessModal: (name: PropslessModalName) => void
	closeModal: () => void
	setPendingModal: (modal: ModalState | null) => void
}

export const toModalState = <K extends ModalName>(name: K, props: ModalPropsMap[K]) =>
	({ name, props }) as ModalState

export const useModalStore = create<ModalStoreState>((set) => ({
	activeModal: null,
	pendingModal: null,
	openModal: (name, props) => set({ activeModal: toModalState(name, props) }),
	openPropslessModal: (name) => set({ activeModal: toModalState(name, {}) }),
	closeModal: () => set({ activeModal: null }),
	setPendingModal: (modal) => set({ pendingModal: modal }),
}))
