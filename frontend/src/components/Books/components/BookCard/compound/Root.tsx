import type { MouseEvent, ReactNode } from 'react'
import { Link } from 'react-router-dom'
import { ROUTE_PATHS } from '../../../../../constants/routes'
import { type BookListItem } from '../../../../../types/book'
import { BookCardContext } from './BookCardContext'

interface BookCardRootProps {
	book: BookListItem
	children: ReactNode
	cardClassNames?: string
	linkClassNames?: string
	disableLink?: boolean
	fromList?: string | null
	onClick?: (e: MouseEvent) => void
	isHorizontalCardLayout?: boolean
	isUsePadding?: boolean
	isUseTransition?: boolean
}

const BookCardRoot = ({
	book,
	children,
	cardClassNames = '',
	linkClassNames = '',
	disableLink = false,
	fromList,
	onClick,
	isHorizontalCardLayout,
	isUsePadding,
	isUseTransition,
}: BookCardRootProps) => {
	const cardLayout = isHorizontalCardLayout ? 'justify-between items-center gap-4' : 'flex-col'
	const cardPadding = isUsePadding && 'p-2'
	const cardTransition = isUseTransition && 'duration-300 cursor-pointer'

	const linkTo = fromList
		? `${ROUTE_PATHS.bookPage(book.id)}?list=${fromList}`
		: ROUTE_PATHS.bookPage(book.id)

	const card = (
		<span
			className={`relative flex ${cardLayout} ${cardPadding} ${cardTransition} ${cardClassNames}`}
		>
			{children}
		</span>
	)

	const content = disableLink ? (
		card
	) : (
		<Link
			to={linkTo}
			onClick={onClick}
			className={`group h-full text-inherit hover:text-inherit visited:text-inherit ${linkClassNames}`}
		>
			{card}
		</Link>
	)

	return <BookCardContext.Provider value={book}>{content}</BookCardContext.Provider>
}

export default BookCardRoot
