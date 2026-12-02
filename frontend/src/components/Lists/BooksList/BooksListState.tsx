import type { ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { cn } from '../../../lib/cn'
import { BOOKS_LISTS } from '../../../types/book'
import { getBooksListEmptyConfig } from '../../Books/model/emptyListsConfig'
import ListHeader from '../ListHeader/ListHeader'
import ListState, { type ListVariant } from '../ListState/ListState'
import { useBooksListContext } from './context'

interface BooksListStateProps {
	children: ReactNode
	variant?: ListVariant
	listTitle?: string
	icon?: ReactNode
	listTotal?: (visibleCount: number, total: number) => string
	className?: string
}

const BooksListState = ({
	children,
	variant,
	listTitle,
	icon,
	listTotal,
	className,
}: BooksListStateProps) => {
	const { books, total, isInitialLoading, isEmpty, isError, isFiltered, listType } =
		useBooksListContext()
	const { user, isLoading: isAuthLoading } = useAuth()
	const navigate = useNavigate()

	const isGuest = !isAuthLoading && !user
	const emptyConfig = getBooksListEmptyConfig(listType, { isFiltered, isError, isGuest })

	const handleEmptyButtonClick = () => {
		if (isGuest) void navigate(ROUTES.AUTH)
		else if (listType === BOOKS_LISTS.my_books.value) void navigate(ROUTES.ADD_BOOK)
	}

	return (
		<div className={cn('flex flex-col flex-1 h-full', className)}>
			<ListHeader title={listTitle} icon={icon} total={listTotal?.(books.length, total)} />
			<ListState
				isLoading={isInitialLoading}
				isEmpty={isEmpty || (isError && books.length === 0)}
				emptyConfig={emptyConfig}
				onEmptyButtonClick={handleEmptyButtonClick}
				variant={variant}
			>
				{children}
			</ListState>
		</div>
	)
}

export default BooksListState
