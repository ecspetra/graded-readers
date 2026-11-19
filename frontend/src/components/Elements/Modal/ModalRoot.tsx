import * as Dialog from '@radix-ui/react-dialog'
import { MODAL_REGISTRY, type ModalName, type ModalPropsMap } from '../../../config/modals'
import { useModalStore } from '../../../store/useModalStore'

const renderModal = <K extends ModalName>(
	name: K,
	props: ModalPropsMap[K],
	onClose: () => void,
) => {
	const Modal = MODAL_REGISTRY[name].component
	return <Modal key={name} {...props} onClose={onClose} />
}

const ModalRoot = () => {
	const activeModal = useModalStore((state) => state.activeModal)
	const closeModal = useModalStore((state) => state.closeModal)

	const entry = activeModal ? MODAL_REGISTRY[activeModal.name] : null

	return (
		<Dialog.Root
			open={Boolean(activeModal)}
			onOpenChange={(open) => {
				if (!open) closeModal()
			}}
		>
			<Dialog.Portal>
				<Dialog.Overlay className="z-30 fixed inset-0 bg-dark-navy/50 backdrop-blur-sm" />

				<Dialog.Content
					onClick={(e) => e.stopPropagation()}
					onPointerDown={(e) => e.stopPropagation()}
					className={`bg-card fixed left-1/2 top-1/2 w-[calc(100%-2rem)] max-w-lg max-h-[calc(100dvh-2rem)] overflow-y-auto -translate-x-1/2 -translate-y-1/2 card-border rounded-2xl px-4 sm:px-6 pt-5 pb-6 focus:outline-none z-30 ${entry?.contentClassName ?? ''}`}
				>
					{activeModal && renderModal(activeModal.name, activeModal.props, closeModal)}
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	)
}

export default ModalRoot
