import { type JSX } from 'react'
import { getBooksListEmptyConfig } from '../../Books/model/emptyListsConfig'
import Button from '../../Elements/Button/Button'
import Title from '../../Title/Title'
import ListState from '../ListState/ListState'
import { useBooksListContext } from './context'

interface BooksListStateProps {
	children: React.ReactNode
	isCompactLayout?: boolean
	listTitle?: string
	icon?: JSX.Element
	listTotal?: (visibleCount: number, total: number) => string
	listButton?: string
	classNames?: string
}

const BooksListState: React.FC<BooksListStateProps> = ({
	children,
	isCompactLayout,
	listTitle,
	icon,
	listTotal,
	listButton,
	classNames,
}) => {
	const { books, total, isInitialLoading, isEmpty, isFiltered, listType } = useBooksListContext()

	const resolvedListTotal = listTotal?.(books.length, total)
	const emptyConfig = getBooksListEmptyConfig(listType, isFiltered)
	const isShowIcon = !!icon
	const isShowListHeader = !!listTitle || !!resolvedListTotal || !!listButton

	return (
		<div className={`flex flex-col flex-1 h-full ${classNames}`}>
			{isShowListHeader && (
				<span className="flex justify-between items-center gap-2 mb-4">
					{listTitle && (
						<span className="flex justify-start items-center gap-2">
							{isShowIcon && icon}
							<Title titleType="h5">{listTitle}</Title>
						</span>
					)}
					{resolvedListTotal && (
						<span className="font-medium text-text_secondary_color text-sm">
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
				emptyConfig={emptyConfig}
				isCompactLayout={isCompactLayout}
			>
				{children}
			</ListState>
		</div>
	)
}

export default BooksListState
