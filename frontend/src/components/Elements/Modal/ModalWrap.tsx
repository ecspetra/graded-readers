import * as Dialog from '@radix-ui/react-dialog'
import type { ReactNode } from 'react'
import Button from '../Button/Button'
import CloseIcon from '../SVGElements/CloseIcon'

interface ModalWrapProps {
	title?: ReactNode
	subtitle?: ReactNode
	children: ReactNode
	footer?: ReactNode
}

const ModalWrap = ({ title, subtitle, children, footer }: ModalWrapProps) => (
	<>
		<Dialog.Close asChild>
			<Button
				variant="transparent"
				size="small"
				icon={<CloseIcon color="var(--ink-muted)" />}
				className="top-3 sm:top-4 right-3 sm:right-4 absolute"
				aria-label="Close"
			/>
		</Dialog.Close>
		<Dialog.Title className={title ? 'pr-10 font-bold text-xl sm:text-2xl break-words' : 'sr-only'}>
			{title ?? 'Dialog'}
		</Dialog.Title>
		{subtitle && (
			<Dialog.Description className="mt-1 text-ink-muted text-sm">{subtitle}</Dialog.Description>
		)}
		<div className="mt-4">{children}</div>
		{footer && (
			<div className="flex sm:flex-row flex-col-reverse sm:flex-wrap sm:justify-end sm:items-center gap-3 mt-6 [&>*]:w-full sm:[&>*]:w-auto">
				{footer}
			</div>
		)}
	</>
)

export default ModalWrap
