import { useEffect } from 'react'
import { useLocation, useSearchParams } from 'react-router-dom'
import { getActiveSectionTitle, getRouteParam } from '../components/Header/Header.utils'
import { ROUTES } from '../constants/routes'
import { formatAuthors } from '../handlers/bookHandlers'
import type { BookDetailItem } from '../types/book'
import { parsePageParam } from '../utils/number'
import { useBookQuery } from './useBookQuery'

const SITE_NAME = 'Graded Readers'
const NOT_FOUND_TITLE = 'Page not found'

const getBookTitle = ({ title, authors }: BookDetailItem) =>
	authors.length ? `${title} by ${formatAuthors(authors)}` : title

/** Titles match the ones the API puts into the HTML (backend/app/seo/pages.py). */
export const useDocumentTitle = () => {
	const { pathname } = useLocation()
	const [searchParams] = useSearchParams()
	const bookId =
		getRouteParam(pathname, ROUTES.BOOK_PAGE) ?? getRouteParam(pathname, ROUTES.READER_PAGE)
	const { data: book, isLoading } = useBookQuery(bookId)

	const sectionTitle = getActiveSectionTitle({
		pathname,
		libraryListParam: searchParams.get('list'),
		bookPageTitle: book && getBookTitle(book),
	})
	const page = pathname === ROUTES.LIBRARY ? parsePageParam(searchParams.get('page')) : 1
	const title = `${sectionTitle || NOT_FOUND_TITLE}${page > 1 ? `, page ${page}` : ''}`

	useEffect(() => {
		if (!isLoading) document.title = `${title} | ${SITE_NAME}`
	}, [title, isLoading])
}
