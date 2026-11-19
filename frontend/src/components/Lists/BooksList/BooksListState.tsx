import { type JSX } from 'react'
import { useNavigate } from 'react-router-dom'
import { ROUTES } from '../../../constants/routes'
import { useAuth } from '../../../hooks/useAuth'
import { BOOKS_LISTS } from '../../../types/book'
import { getBooksListEmptyConfig } from '../../Books/model/emptyListsConfig'
import Button from '../../Elements/Button/Button'
import Title from '../../Title/Title'
import ListState, { type ListVariant } from '../ListState/ListState'
import { useBooksListContext } from './context'

interface BooksListStateProps {
	children: React.ReactNode
	variant?: ListVariant
	listTitle?: string
	icon?: JSX.Element
	listTotal?: (visibleCount: number, total: number) => string
	listButton?: string
	classNames?: string
}

const BooksListState: React.FC<BooksListStateProps> = ({
	children,
	variant,
	listTitle,
	icon,
	listTotal,
	listButton,
	classNames,
}) => {
	const { books, total, isInitialLoading, isEmpty, isError, isFiltered, listType } =
		useBooksListContext()
	const { user, isLoading: isAuthLoading } = useAuth()
	const navigate = useNavigate()

	const resolvedListTotal = listTotal?.(books.length, total)
	const isGuest = !isAuthLoading && !user
	const emptyConfig = getBooksListEmptyConfig(listType, { isFiltered, isError, isGuest })
	const handleEmptyButtonClick = () => {
		if (isGuest) navigate(ROUTES.AUTH)
		else if (listType === BOOKS_LISTS.my_books.value) navigate(ROUTES.ADD_BOOK)
	}
	const isShowIcon = !!icon
	const isShowListHeader = !!listTitle || !!resolvedListTotal || !!listButton

	return (
		<div className={`flex flex-col flex-1 h-full ${classNames}`}>
			{isShowListHeader && (
				<span className="flex flex-wrap justify-between items-center gap-2 mb-4">
					{listTitle && (
						<span className="flex justify-start items-center gap-2">
							{isShowIcon && icon}
							<Title titleType="h5">{listTitle}</Title>
						</span>
					)}
					{resolvedListTotal && (
						<span className="font-medium text-ink-muted text-sm">
							{resolvedListTotal}
						</span>
					)}
					{listButton && (
						<Button buttonType="neutral" buttonSize="small">
							{listButton}
						</Button>
					)}
				</span>
			)}
			<ListState
				isLoading={isInitialLoading}
				isEmpty={isEmpty}
				emptyConfig={{ ...emptyConfig, onButtonClick: handleEmptyButtonClick }}
				variant={variant}
			>
				{children}
			</ListState>
		</div>
	)
}

export default BooksListState
