import type { ReactNode } from 'react'
import { cn } from '../../../../../lib/cn'

interface BookCardCoverProps {
	children: ReactNode
	className?: string
}

const BookCardCover = ({ children, className }: BookCardCoverProps) => (
	<span className={cn('block relative', className)}>{children}</span>
)

export default BookCardCover
