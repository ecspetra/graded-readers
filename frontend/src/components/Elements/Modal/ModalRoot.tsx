import * as Dialog from '@radix-ui/react-dialog'
import { MODAL_REGISTRY } from '../../../config/modals'
import { useThemeContext } from '../../../context/ThemeContext'
import { useModalStore } from '../../../store/useModalStore'

const ModalRoot = () => {
	const { isLightTheme } = useThemeContext()
	const activeModal = useModalStore((state) => state.activeModal)
	const closeModal = useModalStore((state) => state.closeModal)

	const entry = activeModal ? MODAL_REGISTRY[activeModal.name as keyof typeof MODAL_REGISTRY] : null
	const ActiveModalComponent = entry?.component

	return (
		<Dialog.Root open={Boolean(activeModal)} onOpenChange={(open) => !open && closeModal()}>
			<Dialog.Portal>
				<Dialog.Overlay className="z-30 fixed inset-0 bg-[rgba(var(--color-dark-navy),0.5)] backdrop-blur-sm" />

				<Dialog.Content
					onClick={(e) => e.stopPropagation()}
					onPointerDown={(e) => e.stopPropagation()}
					className={`${isLightTheme ? 'bg-white' : 'bg-slate_black'} fixed left-1/2 top-1/2 w-full max-w-lg -translate-x-1/2 -translate-y-1/2 card-border rounded-2xl px-6 pt-5 pb-6 focus:outline-none z-30 ${entry?.contentClassName ?? ''}`}
				>
					{ActiveModalComponent && activeModal && (
						// Пропсы конкретной модалки берутся из реестра по имени, TS не может связать их статически
						// eslint-disable-next-line @typescript-eslint/no-explicit-any
						<ActiveModalComponent {...(activeModal.props as any)} onClose={closeModal} />
					)}
				</Dialog.Content>
			</Dialog.Portal>
		</Dialog.Root>
	)
}

export default ModalRoot
