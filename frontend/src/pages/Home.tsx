import { Navigate } from 'react-router-dom'
import ButtonLink from '../components/Elements/Button/ButtonLink'
import PageLoader from '../components/Elements/SVGElements/PageLoader'
import CatalogLevels from '../components/Home/CatalogLevels'
import BooksList from '../components/Lists/BooksList/BooksList'
import Title from '../components/Title/Title'
import { ROUTES } from '../constants/routes'
import { useAuth } from '../hooks/useAuth'
import { BOOKS_LISTS } from '../types/book'

const FEATURED_BOOKS_COUNT = 4

const Home = () => {
	const { user, isLoading } = useAuth()

	if (isLoading) return <PageLoader isCentered />
	if (user) return <Navigate to={ROUTES.LIBRARY} replace />

	return (
		<div className="z-10 flex flex-col gap-12 w-full">
			<section className="max-w-2xl">
				<Title titleType="h1" className="mb-4">
					Read books at your language level
				</Title>
				<p className="mb-8 text-ink-soft text-lg">
					Pick a book from the library or upload your own, and read it in a version adapted to your
					level, from A1 to C2.
				</p>
				<div className="flex flex-wrap items-center gap-4">
					<ButtonLink to={ROUTES.LIBRARY} variant="primary">
						Browse the library
					</ButtonLink>
					<ButtonLink to={ROUTES.ABOUT} variant="default">
						How it works
					</ButtonLink>
				</div>
			</section>
			<BooksList.Root
				listType={BOOKS_LISTS.public_library.value}
				linkListParam={BOOKS_LISTS.public_library.value}
				booksToRenderCount={FEATURED_BOOKS_COUNT}
				className="flex-none h-auto"
			>
				<BooksList.State listTitle="From the library">
					<BooksList.Grid />
				</BooksList.State>
			</BooksList.Root>
			<CatalogLevels />
		</div>
	)
}

export default Home
