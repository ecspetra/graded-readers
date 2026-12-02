import * as Dialog from '@radix-ui/react-dialog'
import { MODAL_REGISTRY, type ModalName, type ModalPropsMap } from '../../../config/modals'
import { cn } from '../../../lib/cn'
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
				<Dialog.Overlay className="z-50 fixed inset-0 bg-dark-navy/50 backdrop-blur-sm data-[state=open]:animate-fade-in" />
				<Dialog.Content
					aria-describedby={undefined}
					className={cn(
						'top-1/2 left-1/2 z-50 fixed bg-card px-4 sm:px-6 pt-5 pb-6 border border-line rounded-2xl w-[calc(100%-1.5rem)] max-w-lg max-h-[calc(100dvh-1.5rem)] overflow-y-auto overscroll-contain -translate-x-1/2 -translate-y-1/2 focus:outline-none',
						entry?.contentClassName,
					)}
				>
					{activeModal && renderModal(activeModal.name, activeModal.props, closeModal)}
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	)
}

export default ModalRoot
