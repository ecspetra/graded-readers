import React from 'react'
import Button from '../../../../Elements/Button/Button'
import DeleteIcon from '../../../../Elements/SVGElements/DeleteIcon'

interface RemoveWordButtonProps {
	onClick: () => void
	classNames?: string
	children?: React.ReactNode
}

const RemoveWordButton: React.FC<RemoveWordButtonProps> = ({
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
	>
		{children}
	</Button>
)

export default RemoveWordButton
