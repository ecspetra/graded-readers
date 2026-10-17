import { type JSX } from 'react'
import { BOOKS_LISTS } from '../../../types/book'
import BooksList from '../BooksList/BooksList'

type UserProgressBooksListProps = {
	listTitle: string
	classNames?: string
	icon?: JSX.Element
}

const UserProgressBooksList: React.FC<UserProgressBooksListProps> = ({
	listTitle,
	classNames = '',
	icon,
}) => (
	<BooksList.Root
		listType={BOOKS_LISTS.currently_reading.value}
		layout="verticalList"
		booksToRenderCount={2}
		classNames={classNames}
	>
		<BooksList.State isCompactLayout listTitle={listTitle} icon={icon}>
			<BooksList.Grid />
			<BooksList.LoadMore classNames="w-fit mx-auto mt-6" />
		</BooksList.State>
	</BooksList.Root>
)

export default UserProgressBooksList
