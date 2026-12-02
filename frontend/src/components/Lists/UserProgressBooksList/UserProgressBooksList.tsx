import type { ReactNode } from 'react'
import { BOOKS_LISTS } from '../../../types/book'
import BooksList from '../BooksList/BooksList'

interface UserProgressBooksListProps {
	listTitle: string
	className?: string
	icon?: ReactNode
}

const UserProgressBooksList = ({ listTitle, className, icon }: UserProgressBooksListProps) => (
	<BooksList.Root
		listType={BOOKS_LISTS.currently_reading.value}
		layout="verticalList"
		booksToRenderCount={2}
		className={className}
	>
		<BooksList.State variant="card" listTitle={listTitle} icon={icon}>
			<BooksList.Grid />
			<BooksList.LoadMore />
		</BooksList.State>
	</BooksList.Root>
)

export default UserProgressBooksList
