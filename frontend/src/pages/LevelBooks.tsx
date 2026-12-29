import { useLocation } from 'react-router-dom'
import ButtonLink from '../components/Elements/Button/ButtonLink'
import BooksList from '../components/Lists/BooksList/BooksList'
import Title from '../components/Title/Title'
import { ROUTES } from '../constants/routes'
import { getLevelBooksTitle, parseLevelBooksPath } from '../handlers/levelBooks'
import { BOOKS_LISTS } from '../types/book'
import NotFound from './NotFound'

const LevelBooks = () => {
	const { pathname } = useLocation()
	const levelBooks = parseLevelBooksPath(pathname)

	if (!levelBooks) return <NotFound />

	return (
		<BooksList.Root
			key={pathname}
			listType={BOOKS_LISTS.public_library.value}
			linkListParam={BOOKS_LISTS.public_library.value}
			initialFilters={levelBooks}
		>
			<div className="flex flex-wrap justify-between items-end gap-4 mb-8">
				<Title titleType="h2" as="h1" className="mb-0">
					{getLevelBooksTitle(levelBooks)}
				</Title>
				<ButtonLink to={ROUTES.LIBRARY} variant="text">
					All books
				</ButtonLink>
			</div>
			<BooksList.State>
				<BooksList.Grid />
				<BooksList.LoadMore />
			</BooksList.State>
		</BooksList.Root>
	)
}

export default LevelBooks
