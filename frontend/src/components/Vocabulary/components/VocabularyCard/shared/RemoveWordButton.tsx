import React from 'react'
import Button from '../../../../Elements/Button/Button'
import DeleteIcon from '../../../../Elements/SVGElements/DeleteIcon'

interface RemoveWordButtonProps {
	word: string
	onClick: () => void
	classNames?: string
	children?: React.ReactNode
}

const RemoveWordButton: React.FC<RemoveWordButtonProps> = ({
	word,
	onClick,
	classNames = '',
	children,
}) => (
	<Button
		buttonType="default"
		buttonSize="small"
		buttonIcon={<DeleteIcon />}
		onClick={onClick}
		classNames={`flex-none ${classNames}`}
		aria-label={children ? undefined : `Remove “${word}” from vocabulary`}
	>
		{children}
	</Button>
)

export default RemoveWordButton
