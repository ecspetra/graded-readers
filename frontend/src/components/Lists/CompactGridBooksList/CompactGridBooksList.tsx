import { type JSX } from 'react'
import { BOOKS_LISTS } from '../../../types/book'
import BooksList from '../BooksList/BooksList'

type CompactGridBooksListProps = {
	listTitle: string
	classNames?: string
	icon?: JSX.Element
}

const CompactGridBooksList: React.FC<CompactGridBooksListProps> = ({
	listTitle,
	classNames = '',
	icon,
}) => (
	<BooksList.Root
		listType={BOOKS_LISTS.favorites.value}
		layout="compactGrid"
		booksToRenderCount={4}
		classNames={classNames}
	>
		<BooksList.State
			variant="card"
			listTitle={listTitle}
			icon={icon}
			listTotal={(count) => `${count} book${count === 1 ? '' : 's'} saved`}
		>
			<BooksList.Grid />
			<BooksList.LoadMore classNames="w-fit mx-auto mt-6" />
		</BooksList.State>
	</BooksList.Root>
)

export default CompactGridBooksList
