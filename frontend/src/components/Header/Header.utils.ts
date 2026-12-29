import { matchPath } from 'react-router-dom'
import { ROUTES } from '../../constants/routes'
import { getLevelBooksTitle, parseLevelBooksPath } from '../../handlers/levelBooks'
import { BOOKS_LISTS, parseListType } from '../../types/book'

export const getRouteParam = (pathname: string, route: string, param = 'bookId') =>
	matchPath(route, pathname)?.params[param] ?? null

export const doesPathMatchRoute = (pathname: string, route: string) =>
	Boolean(matchPath(route, pathname))

const STATIC_TITLES: Partial<Record<string, string>> = {
	[ROUTES.HOME]: 'Books adapted to your language level',
	[ROUTES.ABOUT]: 'About',
	[ROUTES.VOCABULARY]: 'Vocabulary',
	[ROUTES.AUTH]: 'Log in',
	[ROUTES.SIGNUP]: 'Sign up',
	[ROUTES.FORGOT_PASSWORD]: 'Forgot Password',
	[ROUTES.ADD_BOOK]: 'Convert Book',
	[ROUTES.PROFILE]: 'Profile',
	[ROUTES.CONVERSIONS]: 'Free Conversions',
	[ROUTES.VERIFY_EMAIL]: 'Verify Email',
}

interface GetActiveSectionTitleParams {
	pathname: string
	libraryListParam: string | null
	bookPageTitle?: string
}

export const getActiveSectionTitle = ({
	pathname,
	libraryListParam,
	bookPageTitle,
}: GetActiveSectionTitleParams) => {
	if (pathname === ROUTES.LIBRARY) return BOOKS_LISTS[parseListType(libraryListParam)].label
	if (doesPathMatchRoute(pathname, ROUTES.VERIFY_EMAIL_CALLBACK)) return 'Verify Email'
	if (doesPathMatchRoute(pathname, ROUTES.RESET_PASSWORD)) return 'Reset Password'
	const levelBooks = parseLevelBooksPath(pathname)
	if (levelBooks) return getLevelBooksTitle(levelBooks)
	return STATIC_TITLES[pathname] ?? bookPageTitle ?? ''
}
