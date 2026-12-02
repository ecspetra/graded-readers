import type { ReactNode } from 'react'
import { cn } from '../../../../../lib/cn'
import Button from '../../../../Elements/Button/Button'
import DeleteIcon from '../../../../Elements/SVGElements/DeleteIcon'

interface RemoveWordButtonProps {
	word: string
	onClick: () => void
	className?: string
	children?: ReactNode
}

const RemoveWordButton = ({ word, onClick, className, children }: RemoveWordButtonProps) => (
	<Button
		variant="default"
		size="small"
		icon={<DeleteIcon />}
		onClick={onClick}
		className={cn('flex-none', className)}
		aria-label={`Remove “${word}” from vocabulary`}
	>
		{children}
	</Button>
)

export default RemoveWordButton
