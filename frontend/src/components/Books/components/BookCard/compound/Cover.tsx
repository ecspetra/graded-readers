import React from 'react'

interface BookCardCoverProps {
	children: React.ReactNode
	classNames?: string
}

const BookCardCover: React.FC<BookCardCoverProps> = ({
	children,
	classNames = 'block relative',
}) => <span className={classNames}>{children}</span>

export default BookCardCover
