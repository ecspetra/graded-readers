import * as Dialog from '@radix-ui/react-dialog'
import { type ReactNode } from 'react'
import Button from '../Button/Button'
import CloseIcon from '../SVGElements/CloseIcon'

interface ModalWrapProps {
	title?: ReactNode
	subtitle?: ReactNode
	children: ReactNode
	footer?: ReactNode
	onClose: () => void
}

const ModalWrap = ({ title, subtitle, children, footer, onClose }: ModalWrapProps) => {
	return (
		<>
			<Dialog.Close asChild>
				<Button
					buttonType="transparent"
					buttonSize="small"
					buttonIcon={<CloseIcon color="var(--ink-muted)" classNames="size-5" />}
					classNames="absolute top-4 right-4"
					onClick={onClose}
				/>
			</Dialog.Close>

			{title ? (
				<Dialog.Title className="max-w-[calc(100%-40px)] font-bold text-xl sm:text-2xl break-words">
					{title}
				</Dialog.Title>
			) : (
				<Dialog.Title className="sr-only">Dialog</Dialog.Title>
			)}

			{subtitle && (
				<Dialog.Description className="mt-1 text-gray-500 text-sm">{subtitle}</Dialog.Description>
			)}

			<div className="mt-4">{children}</div>

			{footer && (
				<div className="flex flex-wrap justify-end items-center gap-3 sm:gap-4 mt-6">{footer}</div>
			)}
		</>
	)
}

export default ModalWrap
