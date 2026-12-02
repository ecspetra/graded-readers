import type { ReactNode } from 'react'
import { BOOKS_LISTS } from '../../../types/book'
import { pluralize } from '../../../utils/string'
import BooksList from '../BooksList/BooksList'

interface CompactGridBooksListProps {
	listTitle: string
	className?: string
	icon?: ReactNode
}

const CompactGridBooksList = ({ listTitle, className, icon }: CompactGridBooksListProps) => (
	<BooksList.Root
		listType={BOOKS_LISTS.favorites.value}
		layout="compactGrid"
		booksToRenderCount={4}
		className={className}
	>
		<BooksList.State
			variant="card"
			listTitle={listTitle}
			icon={icon}
			listTotal={(_count, total) => `${pluralize(total, 'book')} saved`}
		>
			<BooksList.Grid />
			<BooksList.LoadMore />
		</BooksList.State>
	</BooksList.Root>
)

export default CompactGridBooksList
