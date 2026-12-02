import type { ReactNode } from 'react'
import { cn } from '../../../../../lib/cn'

interface BookCardBodyProps {
	children: ReactNode
	className?: string
}

const BookCardBody = ({ children, className }: BookCardBodyProps) => (
	<span className={cn('flex flex-col flex-1 px-2 pt-4 pb-2', className)}>{children}</span>
)

export default BookCardBody
