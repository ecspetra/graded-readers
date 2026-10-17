import { matchPath } from 'react-router-dom'
import { EXAMPLE_EPUB_TEXT } from '../../config/exampleEPUBText'
import { ROUTES } from '../../constants/routes'
import { LIBRARY_LIST_TITLES } from './Header.constants'

export const getRouteParamId = (pathname: string, routeTemplate: string): string | null => {
	const prefix = routeTemplate.replace(/:[^/]+$/, '')
	const match = pathname.match(new RegExp(`^${prefix}([^/]+)`))
	return match ? match[1] : null
}

export const doesPathMatchRoute = (pathname: string, route: string): boolean =>
	Boolean(matchPath(route, pathname))

export const getExampleBookById = (bookId: string | null) =>
	bookId ? (EXAMPLE_EPUB_TEXT.find((book) => book.id === bookId) ?? null) : null

interface GetActiveSectionTitleParams {
	pathname: string
	libraryListParam: string | null
	bookPageTitle?: string
}

export const getActiveSectionTitle = ({
	pathname,
	libraryListParam,
	bookPageTitle,
}: GetActiveSectionTitleParams): string => {
	switch (true) {
		case pathname === ROUTES.HOME:
			return 'Home'
		case pathname === ROUTES.LIBRARY:
			return LIBRARY_LIST_TITLES[libraryListParam ?? ''] ?? 'Public Library'
		case pathname === ROUTES.VOCABULARY:
			return 'Vocabulary'
		case pathname === ROUTES.AUTH:
			return 'Log in'
		case pathname === ROUTES.SIGNUP:
			return 'Sign up'
		case pathname === ROUTES.FORGOT_PASSWORD:
			return 'Forgot Password'
		case pathname === ROUTES.ADD_BOOK:
			return 'Convert Book'
		case pathname === ROUTES.PROFILE:
			return 'Profile'
		case pathname === ROUTES.UPGRADE_TO_PRO:
			return 'Upgrade to PRO'
		case pathname === ROUTES.BUY_CREDITS:
			return 'Buy Credits'
		case pathname.startsWith(ROUTES.VERIFY_EMAIL):
		case doesPathMatchRoute(pathname, ROUTES.VERIFY_EMAIL_CALLBACK):
			return 'Verify Email'
		case !!bookPageTitle:
			return bookPageTitle!
		default:
			return ''
	}
}
