import React from 'react'

interface BookCardBodyProps {
	children: React.ReactNode
	pinFooterToBottom?: boolean
	classNames?: string
}

const BookCardBody: React.FC<BookCardBodyProps> = ({
	children,
	pinFooterToBottom = false,
	classNames = '',
}) => (
	<span
		className={`flex flex-col flex-1 px-2 pt-4 pb-2 ${classNames}`}
	>
		{pinFooterToBottom ? <span className="flex flex-col h-full">{children}</span> : children}
	</span>
)

export default BookCardBody
