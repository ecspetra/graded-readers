import type { ReactNode } from 'react'

interface BookCardCoverProps {
	children: ReactNode
	classNames?: string
}

const BookCardCover = ({ children, classNames = 'block relative' }: BookCardCoverProps) => (
	<span className={classNames}>{children}</span>
)

export default BookCardCover
