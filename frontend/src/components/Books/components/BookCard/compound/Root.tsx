import type { MouseEvent, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ROUTE_PATHS } from '../../../../../constants/routes'
import { cn } from '../../../../../lib/cn'
import type { BookListItem } from '../../../../../types/book'
import { BookCardContext } from './BookCardContext'

interface BookCardRootProps {
	book: BookListItem
	children: ReactNode
	cardClassName?: string
	linkClassName?: string
	disableLink?: boolean
	fromList?: string | null
	isHorizontal?: boolean
}

const preventNavigationFromButtons = (event: MouseEvent) => {
	if ((event.target as HTMLElement).closest('button')) event.preventDefault()
}

const BookCardRoot = ({
	book,
	children,
	cardClassName,
	linkClassName,
	disableLink = false,
	fromList,
	isHorizontal = false,
}: BookCardRootProps) => {
	const card = (
		<span
			className={cn(
				'relative flex',
				isHorizontal ? 'justify-between items-center gap-4' : 'flex-col',
				cardClassName,
			)}
		>
			{children}
		</span>
	)

	return (
		<BookCardContext.Provider value={book}>
			{disableLink ? (
				card
			) : (
				<Link
					to={ROUTE_PATHS.bookPage(book.id, fromList)}
					onClick={preventNavigationFromButtons}
					className={cn('group block h-full text-inherit hover:text-inherit', linkClassName)}
				>
					{card}
				</Link>
			)}
		</BookCardContext.Provider>
	)
}

export default BookCardRoot
