import { create } from 'zustand'

export interface ActiveModal {
	name: string
	props: Record<string, unknown>
}

interface ModalState {
	activeModal: ActiveModal | null
	pendingModal: ActiveModal | null
	openModal: (name: string, props?: Record<string, unknown>) => void
	closeModal: () => void
	setPendingModal: (modal: ActiveModal | null) => void
}

export const useModalStore = create<ModalState>((set) => ({
	activeModal: null,
	pendingModal: null,
	openModal: (name, props = {}) => set({ activeModal: { name, props } }),
	closeModal: () => set({ activeModal: null }),
	setPendingModal: (modal) => set({ pendingModal: modal }),
}))
